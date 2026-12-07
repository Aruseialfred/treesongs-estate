package handlers

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
	"net/smtp"
	"os"
	"strings"
	"time"
)

func sendEmailNotification(to, subject, body string) {
	to = strings.TrimSpace(to)
	if to == "" {
		log.Printf("[EMAIL SKIPPED] Empty recipient for subject: %s", subject)
		return
	}

	// 1. Primary: Resend HTTPS API (Port 443 — works on Render Free Tier)
	if apiKey := strings.TrimSpace(os.Getenv("RESEND_API_KEY")); apiKey != "" {
		from := strings.TrimSpace(os.Getenv("EMAIL_FROM"))
		if from == "" {
			from = "Treesongs Estate <onboarding@resend.dev>"
		}
		if err := sendViaResend(apiKey, from, to, subject, body); err != nil {
			log.Printf("[RESEND ERROR] Failed to send email to %s: %v", to, err)
		} else {
			log.Printf("[RESEND OK] Sent '%s' to %s", subject, to)
		}
		return
	}

	// 2. Fallback: Standard SMTP (local dev, VPS, or paid Render instance)
	host := strings.TrimSpace(os.Getenv("SMTP_HOST"))
	port := strings.TrimSpace(os.Getenv("SMTP_PORT"))
	user := strings.TrimSpace(os.Getenv("SMTP_USER"))
	pass := strings.TrimSpace(os.Getenv("SMTP_PASS"))
	from := strings.TrimSpace(os.Getenv("SMTP_FROM"))

	if host != "" {
		if port == "" {
			port = "587"
		}
		auth := smtp.PlainAuth("", user, pass, host)
		msg := []byte(fmt.Sprintf("From: %s\r\nTo: %s\r\nSubject: %s\r\n\r\n%s\r\n", from, to, subject, body))
		if err := smtp.SendMail(host+":"+port, auth, from, []string{to}, msg); err != nil {
			log.Printf("[SMTP ERROR] Failed to send email to %s: %v", to, err)
		} else {
			log.Printf("[SMTP OK] Sent '%s' to %s", subject, to)
		}
		return
	}

	// 3. Development fallback: Print to server logs
	log.Printf("[EMAIL LOG] To: %s | Subject: %s\n%s\n", to, subject, body)
}

func sendViaResend(apiKey, from, to, subject, textBody string) error {
	payload := map[string]any{
		"from":    from,
		"to":      []string{to},
		"subject": subject,
		"text":    textBody,
	}
	data, err := json.Marshal(payload)
	if err != nil {
		return err
	}

	req, err := http.NewRequest(http.MethodPost, "https://api.resend.com/emails", bytes.NewReader(data))
	if err != nil {
		return err
	}
	req.Header.Set("Authorization", "Bearer "+apiKey)
	req.Header.Set("Content-Type", "application/json")

	client := &http.Client{Timeout: 10 * time.Second}
	resp, err := client.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()

	if resp.StatusCode >= 300 {
		respBody, _ := io.ReadAll(resp.Body)
		return fmt.Errorf("resend status %d: %s", resp.StatusCode, string(respBody))
	}
	return nil
}
