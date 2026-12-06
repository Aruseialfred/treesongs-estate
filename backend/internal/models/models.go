package models

import "time"

type Plot struct {
	ID           uint      `gorm:"primaryKey" json:"id"`
	PlotNumber   int       `gorm:"uniqueIndex;not null" json:"plot_number"`
	Status       string    `gorm:"type:varchar(32);not null;index" json:"status"`
	Collection   string    `gorm:"type:varchar(32);not null;index" json:"collection"`
	SizeCategory string    `gorm:"type:varchar(32);not null;index" json:"size_category"`
	AreaSqm      int       `gorm:"not null" json:"area_sqm"`
	PriceKES     int64     `gorm:"not null;default:0" json:"price_kes"`
	Features     string    `gorm:"type:text;not null" json:"features"`
	Description  string    `gorm:"type:text;not null" json:"description"`
	MapX         int       `gorm:"not null" json:"map_x"`
	MapY         int       `gorm:"not null" json:"map_y"`
	MapW         int       `gorm:"not null" json:"map_w"`
	MapH         int       `gorm:"not null" json:"map_h"`
	UpdatedAt    time.Time `json:"updated_at"`
}

type Enquiry struct {
	ID               uint      `gorm:"primaryKey" json:"id"`
	PlotID           uint      `gorm:"not null;index" json:"plot_id"`
	Plot             Plot      `gorm:"foreignKey:PlotID" json:"plot"`
	FullName         string    `gorm:"type:varchar(120);not null" json:"full_name"`
	Email            string    `gorm:"type:varchar(160);not null" json:"email"`
	Phone            string    `gorm:"type:varchar(40);not null" json:"phone"`
	PreferredContact string    `gorm:"type:varchar(24);not null;default:'WhatsApp'" json:"preferred_contact"`
	Message          string    `gorm:"type:text" json:"message"`
	LeadStatus       string    `gorm:"type:varchar(32);not null;default:'New'" json:"lead_status"`
	CreatedAt        time.Time `json:"created_at"`
}

type AdminSession struct {
	ID        uint      `gorm:"primaryKey" json:"id"`
	Email     string    `gorm:"type:varchar(160);not null;index" json:"email"`
	Token     string    `gorm:"type:varchar(128);uniqueIndex;not null" json:"token"`
	ExpiresAt time.Time `gorm:"not null" json:"expires_at"`
	CreatedAt time.Time `json:"created_at"`
}
