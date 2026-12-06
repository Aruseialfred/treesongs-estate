package handlers

import (
	"crypto/rand"
	"encoding/hex"
	"fmt"
	"log"
	"net/http"
	"net/smtp"
	"os"
	"strconv"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"

	"treesongs-estate/internal/models"
	"treesongs-estate/internal/realtime"
)

type Handler struct {
	DB     *gorm.DB
	Broker *realtime.Broker
}

type InventoryStats struct {
	Total             int   `json:"total"`
	Available         int   `json:"available"`
	Booked            int   `json:"booked"`
	Reserved          int   `json:"reserved"`
	Sold              int   `json:"sold"`
	ToBeDeveloped     int   `json:"to_be_developed"`
	HalfAcreCount     int   `json:"half_acre_count"`
	FullAcreCount     int   `json:"full_acre_count"`
	MinAvailablePrice int64 `json:"min_available_price"`
}

func (h *Handler) Health(c *gin.Context) {
	sqlDB, err := h.DB.DB()
	if err != nil || sqlDB.Ping() != nil {
		c.JSON(http.StatusServiceUnavailable, gin.H{"status": "unhealthy"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"status": "ok", "timestamp": time.Now().UTC()})
}

func (h *Handler) computeStats() InventoryStats {
	var allPlots []models.Plot
	h.DB.Find(&allPlots)

	stats := InventoryStats{Total: len(allPlots)}
	for _, p := range allPlots {
		switch p.Status {
		case "Available":
			stats.Available++
			if p.PriceKES > 0 && (stats.MinAvailablePrice == 0 || p.PriceKES < stats.MinAvailablePrice) {
				stats.MinAvailablePrice = p.PriceKES
			}
		case "Booked":
			stats.Booked++
		case "Reserved":
			stats.Reserved++
		case "Sold":
			stats.Sold++
		case "To be developed":
			stats.ToBeDeveloped++
		}

		if p.SizeCategory == "Half acre" {
			stats.HalfAcreCount++
		} else {
			stats.FullAcreCount++
		}
	}
	return stats
}

func (h *Handler) ListPlots(c *gin.Context) {
	query := h.DB.Model(&models.Plot{}).Order("plot_number ASC")

	if status := c.Query("status"); status != "" && status != "Any" {
		query = query.Where("status = ?", status)
	}
	if collection := c.Query("collection"); collection != "" && collection != "Any" {
		query = query.Where("collection = ?", collection)
	}
	if size := c.Query("size"); size != "" && size != "Any" {
		query = query.Where("size_category = ?", size)
	}
	if feature := c.Query("feature"); feature != "" && feature != "Any" {
		query = query.Where("features ILIKE ?", "%"+feature+"%")
	}
	if minStr := c.Query("min_price"); minStr != "" {
		if minM, err := strconv.ParseFloat(minStr, 64); err == nil && minM > 0 {
			query = query.Where("price_kes >= ?", int64(minM*1_000_000))
		}
	}
	if maxStr := c.Query("max_price"); maxStr != "" {
		if maxM, err := strconv.ParseFloat(maxStr, 64); err == nil && maxM > 0 {
			query = query.Where("price_kes > 0 AND price_kes <= ?", int64(maxM*1_000_000))
		}
	}

	var plots []models.Plot
	if err := query.Find(&plots).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch plots"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"plots": plots,
		"stats": h.computeStats(),
	})
}

func (h *Handler) GetPlot(c *gin.Context) {
	num, err := strconv.Atoi(c.Param("number"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid plot number"})
		return
	}

	var plot models.Plot
	if err := h.DB.Where("plot_number = ?", num).First(&plot).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Plot not found"})
		return
	}

	c.JSON(http.StatusOK, plot)
}

type CreateEnquiryRequest struct {
	PlotNumber       int    `json:"plot_number" binding:"required,min=1,max=57"`
	FullName         string `json:"full_name" binding:"required,min=2,max=120"`
	Email            string `json:"email" binding:"required,email"`
	Phone            string `json:"phone" binding:"required,min=7,max=40"`
	PreferredContact string `json:"preferred_contact"`
	Message          string `json:"message"`
}

func (h *Handler) CreateEnquiry(c *gin.Context) {
	var req CreateEnquiryRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Please fill all required fields with valid details."})
		return
	}

	preferred := req.PreferredContact
	if preferred == "" {
		preferred = "WhatsApp"
	}

	var savedEnquiry models.Enquiry
	var targetPlot models.Plot

	err := h.DB.Transaction(func(tx *gorm.DB) error {
		if err := tx.Where("plot_number = ?", req.PlotNumber).First(&targetPlot).Error; err != nil {
			return fmt.Errorf("NOT_FOUND")
		}
		if targetPlot.Status == "Sold" {
			return fmt.Errorf("PLOT_SOLD")
		}

		savedEnquiry = models.Enquiry{
			PlotID:           targetPlot.ID,
			FullName:         strings.TrimSpace(req.FullName),
			Email:            strings.TrimSpace(strings.ToLower(req.Email)),
			Phone:            strings.TrimSpace(req.Phone),
			PreferredContact: preferred,
			Message:          strings.TrimSpace(req.Message),
			LeadStatus:       "New",
		}
		return tx.Create(&savedEnquiry).Error
	})

	if err != nil {
		switch err.Error() {
		case "NOT_FOUND":
			c.JSON(http.StatusNotFound, gin.H{"error": "The selected plot does not exist."})
		case "PLOT_SOLD":
			c.JSON(http.StatusConflict, gin.H{"error": fmt.Sprintf("Plot %d has just been marked as Sold. Please explore another available plot.", req.PlotNumber)})
		default:
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Unable to save your enquiry. Please try again."})
		}
		return
	}

	savedEnquiry.Plot = targetPlot
	go sendEmailNotification(
		os.Getenv("ADMIN_EMAIL"),
		fmt.Sprintf("New Treesongs Enquiry - Plot %d (%s)", targetPlot.PlotNumber, targetPlot.Collection),
		fmt.Sprintf("Client: %s\nEmail: %s\nPhone: %s (%s)\nPlot: #%d (%s, %s)\nMessage: %s",
			savedEnquiry.FullName, savedEnquiry.Email, savedEnquiry.Phone, savedEnquiry.PreferredContact,
			targetPlot.PlotNumber, targetPlot.Collection, targetPlot.Status, savedEnquiry.Message),
	)

	h.Broker.Broadcast("enquiry_created", gin.H{
		"plot_number": targetPlot.PlotNumber,
		"enquiry_id":  savedEnquiry.ID,
	})

	c.JSON(http.StatusCreated, gin.H{
		"message": "Your enquiry has been recorded. Our estate advisory team will contact you shortly.",
		"enquiry": savedEnquiry,
	})
}

func (h *Handler) StreamEvents(c *gin.Context) {
	c.Writer.Header().Set("Content-Type", "text/event-stream")
	c.Writer.Header().Set("Cache-Control", "no-cache")
	c.Writer.Header().Set("Connection", "keep-alive")
	c.Writer.Header().Set("X-Accel-Buffering", "no")

	ch := h.Broker.Subscribe()
	defer h.Broker.Unsubscribe(ch)

	ticker := time.NewTicker(25 * time.Second)
	defer ticker.Stop()

	fmt.Fprintf(c.Writer, "data: {\"type\":\"connected\"}\n\n")
	c.Writer.Flush()

	ctx := c.Request.Context()
	for {
		select {
		case <-ctx.Done():
			return
		case msg := <-ch:
			fmt.Fprintf(c.Writer, "data: %s\n\n", msg)
			c.Writer.Flush()
		case <-ticker.C:
			fmt.Fprintf(c.Writer, ": keep-alive\n\n")
			c.Writer.Flush()
		}
	}
}

type MagicLinkRequest struct {
	Email string `json:"email" binding:"required,email"`
}

func (h *Handler) RequestMagicLink(c *gin.Context) {
	var req MagicLinkRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Valid email required"})
		return
	}

	adminEmail := strings.ToLower(strings.TrimSpace(os.Getenv("ADMIN_EMAIL")))
	if adminEmail == "" {
		adminEmail = "admin@treesongslimuru.local"
	}

	if strings.ToLower(strings.TrimSpace(req.Email)) != adminEmail {
		c.JSON(http.StatusOK, gin.H{"message": "If this email is authorized, a sign-in link has been sent."})
		return
	}

	tokenBytes := make([]byte, 32)
	if _, err := rand.Read(tokenBytes); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not generate session token"})
		return
	}
	token := hex.EncodeToString(tokenBytes)

	session := models.AdminSession{
		Email:     adminEmail,
		Token:     token,
		ExpiresAt: time.Now().Add(4 * time.Hour),
	}
	if err := h.DB.Create(&session).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not store admin session"})
		return
	}

	frontendURL := os.Getenv("FRONTEND_URL")
	if frontendURL == "" {
		frontendURL = "http://localhost:5173"
	}
	magicLink := fmt.Sprintf("%s/?admin_token=%s", strings.TrimRight(frontendURL, "/"), token)

	go sendEmailNotification(adminEmail, "Treesongs Admin Sign-In Link", "Click to access the Admin Portal:\n"+magicLink)
	log.Printf("\n========================================\nPASSWORDLESS ADMIN MAGIC LINK:\n%s\n========================================\n", magicLink)

	resp := gin.H{"message": "Magic sign-in link generated. Check your inbox (or terminal logs in development)."}
	if os.Getenv("APP_ENV") != "production" {
		resp["dev_magic_link"] = magicLink
		resp["dev_token"] = token
	}
	c.JSON(http.StatusOK, resp)
}

func (h *Handler) VerifyAdminToken(c *gin.Context) {
	token := c.Query("token")
	if token == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Missing token"})
		return
	}

	var session models.AdminSession
	if err := h.DB.Where("token = ? AND expires_at > ?", token, time.Now()).First(&session).Error; err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid or expired sign-in link"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"authenticated": true,
		"email":         session.Email,
		"token":         session.Token,
		"expires_at":    session.ExpiresAt,
	})
}

func (h *Handler) RequireAdmin() gin.HandlerFunc {
	return func(c *gin.Context) {
		authHeader := c.GetHeader("Authorization")
		token := strings.TrimPrefix(authHeader, "Bearer ")
		if token == "" || token == authHeader {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "Admin authorization required"})
			return
		}

		var session models.AdminSession
		if err := h.DB.Where("token = ? AND expires_at > ?", token, time.Now()).First(&session).Error; err != nil {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "Session expired or invalid"})
			return
		}
		c.Set("admin_email", session.Email)
		c.Next()
	}
}

type UpdatePlotRequest struct {
	Status      *string `json:"status"`
	PriceKES    *int64  `json:"price_kes"`
	Features    *string `json:"features"`
	Description *string `json:"description"`
}

func (h *Handler) AdminUpdatePlot(c *gin.Context) {
	num, err := strconv.Atoi(c.Param("number"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid plot number"})
		return
	}

	var req UpdatePlotRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid update payload"})
		return
	}

	var plot models.Plot
	if err := h.DB.Where("plot_number = ?", num).First(&plot).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Plot not found"})
		return
	}

	validStatuses := map[string]bool{
		"Available": true, "Booked": true, "Reserved": true, "Sold": true, "To be developed": true,
	}
	if req.Status != nil {
		if !validStatuses[*req.Status] {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid plot status"})
			return
		}
		plot.Status = *req.Status
	}
	if req.PriceKES != nil && *req.PriceKES >= 0 {
		plot.PriceKES = *req.PriceKES
	}
	if req.Features != nil {
		plot.Features = *req.Features
	}
	if req.Description != nil {
		plot.Description = *req.Description
	}

	if err := h.DB.Save(&plot).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update plot"})
		return
	}

	stats := h.computeStats()
	h.Broker.Broadcast("plot_updated", gin.H{
		"plot":  plot,
		"stats": stats,
	})

	c.JSON(http.StatusOK, gin.H{"plot": plot, "stats": stats})
}

func (h *Handler) AdminListEnquiries(c *gin.Context) {
	var enquiries []models.Enquiry
	if err := h.DB.Preload("Plot").Order("created_at DESC").Find(&enquiries).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch enquiries"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"enquiries": enquiries})
}

type UpdateEnquiryRequest struct {
	LeadStatus string `json:"lead_status" binding:"required"`
}

func (h *Handler) AdminUpdateEnquiry(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid enquiry ID"})
		return
	}

	var req UpdateEnquiryRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "lead_status is required"})
		return
	}

	var enquiry models.Enquiry
	if err := h.DB.Preload("Plot").First(&enquiry, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Enquiry not found"})
		return
	}

	enquiry.LeadStatus = req.LeadStatus
	if err := h.DB.Save(&enquiry).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update lead status"})
		return
	}

	c.JSON(http.StatusOK, enquiry)
}

func (h *Handler) Sitemap(c *gin.Context) {
	base := strings.TrimRight(os.Getenv("FRONTEND_URL"), "/")
	if base == "" {
		base = "http://localhost:5173"
	}
	xml := fmt.Sprintf(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>%s/</loc><changefreq>daily</changefreq><priority>1.0</priority></url>
  <url><loc>%s/#master-plan</loc><changefreq>daily</changefreq><priority>0.9</priority></url>
  <url><loc>%s/#collections</loc><changefreq>weekly</changefreq><priority>0.8</priority></url>
</urlset>`, base, base, base)
	c.Data(http.StatusOK, "application/xml; charset=utf-8", []byte(xml))
}

func (h *Handler) Robots(c *gin.Context) {
	base := strings.TrimRight(os.Getenv("FRONTEND_URL"), "/")
	if base == "" {
		base = "http://localhost:5173"
	}
	body := fmt.Sprintf("User-agent: *\nAllow: /\nSitemap: %s/sitemap.xml\n", base)
	c.Data(http.StatusOK, "text/plain; charset=utf-8", []byte(body))
}

func sendEmailNotification(to, subject, body string) {
	host := os.Getenv("SMTP_HOST")
	port := os.Getenv("SMTP_PORT")
	user := os.Getenv("SMTP_USER")
	pass := os.Getenv("SMTP_PASS")
	from := os.Getenv("SMTP_FROM")

	if host == "" || to == "" {
		log.Printf("[EMAIL LOG] To: %s | Subject: %s\n%s\n", to, subject, body)
		return
	}

	auth := smtp.PlainAuth("", user, pass, host)
	msg := []byte(fmt.Sprintf("From: %s\r\nTo: %s\r\nSubject: %s\r\n\r\n%s\r\n", from, to, subject, body))
	if err := smtp.SendMail(host+":"+port, auth, from, []string{to}, msg); err != nil {
		log.Printf("[EMAIL ERROR] Failed to send email to %s: %v", to, err)
	}
}
