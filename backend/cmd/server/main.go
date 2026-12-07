package main

import (
	"log"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"time"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"

	"treesongs-estate/internal/database"
	"treesongs-estate/internal/handlers"
	"treesongs-estate/internal/realtime"
)

func findDistDir() string {
	candidates := []string{"./dist", "../frontend/dist"}
	for _, dir := range candidates {
		if info, err := os.Stat(filepath.Join(dir, "index.html")); err == nil && !info.IsDir() {
			return dir
		}
	}
	return ""
}

func main() {
	_ = godotenv.Load("../.env")
	_ = godotenv.Load(".env")

	if os.Getenv("APP_ENV") == "production" {
		gin.SetMode(gin.ReleaseMode)
	}

	dsn := os.Getenv("DATABASE_URL")
	if dsn == "" {
		dsn = "postgres://treesongs:treesongs_secret@localhost:5433/treesongs_db?sslmode=disable"
	}

	db, err := database.Connect(dsn)
	if err != nil {
		log.Fatalf("Database startup error: %v", err)
	}

	broker := realtime.NewBroker()
	h := &handlers.Handler{DB: db, Broker: broker}

	origins := []string{"http://localhost:5173", "http://127.0.0.1:5173"}
	if fe := os.Getenv("FRONTEND_URL"); fe != "" && fe != "http://localhost:5173" && fe != "http://127.0.0.1:5173" {
		origins = append(origins, fe)
	}

	r := gin.Default()
	r.Use(cors.New(cors.Config{
		AllowOrigins:     origins,
		AllowMethods:     []string{"GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Authorization"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
		MaxAge:           12 * time.Hour,
	}))

	r.GET("/sitemap.xml", h.Sitemap)
	r.GET("/robots.txt", h.Robots)

	api := r.Group("/api")
	{
		api.GET("/health", h.Health)
		api.GET("/plots", h.ListPlots)
		api.GET("/plots/:number", h.GetPlot)
		api.POST("/enquiries", h.CreateEnquiry)
		api.GET("/events", h.StreamEvents)

		api.POST("/admin/request-link", h.RequestMagicLink)
		api.GET("/admin/verify", h.VerifyAdminToken)

		admin := api.Group("/admin", h.RequireAdmin())
		{
			admin.PATCH("/plots/:number", h.AdminUpdatePlot)
			admin.GET("/enquiries", h.AdminListEnquiries)
			admin.PATCH("/enquiries/:id", h.AdminUpdateEnquiry)
		}
	}

	// Serve built React SPA in production
	if distDir := findDistDir(); distDir != "" {
		log.Printf("Serving compiled frontend from %s", distDir)
		r.Static("/assets", filepath.Join(distDir, "assets"))
		if _, err := os.Stat(filepath.Join(distDir, "images")); err == nil {
			r.Static("/images", filepath.Join(distDir, "images"))
		}
		r.NoRoute(func(c *gin.Context) {
			if strings.HasPrefix(c.Request.URL.Path, "/api") {
				c.JSON(http.StatusNotFound, gin.H{"error": "Endpoint not found"})
				return
			}
			c.File(filepath.Join(distDir, "index.html"))
		})
	}

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	log.Printf("Treesongs Estate server listening on :%s", port)
	if err := r.Run(":" + port); err != nil {
		log.Fatalf("Server failed: %v", err)
	}
}
