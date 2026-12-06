package database

import (
	"fmt"
	"log"

	"gorm.io/gorm"

	"treesongs-estate/internal/models"
)

func SeedPlots(db *gorm.DB) error {
	var count int64
	if err := db.Model(&models.Plot{}).Count(&count).Error; err != nil {
		return err
	}
	if count > 0 {
		log.Printf("Database already contains %d plots; skipping seed.", count)
		return nil
	}

	plots := make([]models.Plot, 0, 57)

	for i := 0; i < 9; i++ {
		num := i + 1
		var x, y int
		if i < 5 {
			x = 100
			y = 65 + i*60
		} else {
			x = 180
			y = 185 + (i-5)*60
		}
		features := "Quiet inner-road position,Tea farms"
		if num >= 6 {
			features = "Water feature,Quiet inner-road position"
		}
		plots = append(plots, models.Plot{
			PlotNumber:   num,
			Status:       "To be developed",
			Collection:   "Bungalow House",
			SizeCategory: "Half acre",
			AreaSqm:      2023,
			PriceKES:     0,
			Features:     features,
			Description:  fmt.Sprintf("Plot %d is designated for a bespoke bungalow residence tucked along the calm western edge beside the estate ponds.", num),
			MapX:         x,
			MapY:         y,
			MapW:         68,
			MapH:         50,
		})
	}

	estateAcrePrices := []int64{66000000, 67500000, 68000000, 69000000, 70000000, 68500000, 67000000}
	for i := 0; i < 7; i++ {
		num := 10 + i
		status := "Available"
		if num == 13 || num == 14 {
			status = "Reserved"
		}
		features := "Water feature,Privacy,Tea farms"
		if i >= 4 {
			features = "City view,Privacy,Green corridor"
		}
		plots = append(plots, models.Plot{
			PlotNumber:   num,
			Status:       status,
			Collection:   "Estate Acre",
			SizeCategory: "Larger / full acre",
			AreaSqm:      4047,
			PriceKES:     estateAcrePrices[i],
			Features:     features,
			Description:  fmt.Sprintf("Plot %d is an expansive full-acre sanctuary offering exceptional privacy, mature highland canopy, and prime views.", num),
			MapX:         278 + i*90,
			MapY:         58,
			MapW:         82,
			MapH:         64,
		})
	}

	signaturePrices := []int64{
		30000000, 31000000, 31500000, 32000000, 32500000, 33000000, 34000000,
		30500000, 32000000, 33500000, 34000000, 34500000, 35000000,
	}
	for i := 0; i < 13; i++ {
		num := 17 + i
		status := "Available"
		if num == 21 || num == 25 {
			status = "Reserved"
		}
		sizeCat := "Half acre"
		area := 2023
		if num == 29 {
			sizeCat = "Larger / full acre"
			area = 2650
		}
		var x, y, w int
		if i < 7 {
			x = 280 + i*90
			y = 150
			w = 78
		} else {
			col := i - 7
			x = 280 + col*104
			y = 216
			w = 88
			if num == 29 {
				w = 96
			}
		}
		features := "City view,Privacy,Tea farms"
		if i%2 == 0 {
			features = "City view,Privacy,Green corridor"
		}
		plots = append(plots, models.Plot{
			PlotNumber:   num,
			Status:       status,
			Collection:   "Signature",
			SizeCategory: sizeCat,
			AreaSqm:      area,
			PriceKES:     signaturePrices[i],
			Features:     features,
			Description:  fmt.Sprintf("Plot %d delivers the estate's finest blend of elevated highland outlook, perimeter privacy, and generous sun exposure.", num),
			MapX:         x,
			MapY:         y,
			MapW:         w,
			MapH:         52,
		})
	}

	premierPrices := []int64{
		22000000, 22500000, 23000000, 23500000, 24000000, 24500000,
		22500000, 23000000, 23500000, 24500000, 25000000,
	}
	for i := 0; i < 11; i++ {
		num := 30 + i
		status := "Available"
		if num == 37 {
			status = "Booked"
		}
		var x, y int
		if i < 6 {
			x = 280 + i*104
			y = 365
		} else {
			x = 280 + (i-6)*122
			y = 430
		}
		features := "Green corridor,City view"
		if i%3 == 0 {
			features = "Tea farms,Privacy"
		} else if i%3 == 1 {
			features = "Water feature,Green corridor"
		}
		plots = append(plots, models.Plot{
			PlotNumber:   num,
			Status:       status,
			Collection:   "Premier",
			SizeCategory: "Half acre",
			AreaSqm:      2023,
			PriceKES:     premierPrices[i],
			Features:     features,
			Description:  fmt.Sprintf("Plot %d occupies a well-balanced mid-estate terrace with buffered green edges and gentle architectural contours.", num),
			MapX:         x,
			MapY:         y,
			MapW:         84,
			MapH:         52,
		})
	}

	selectPrices := []int64{
		17500000, 17500000, 18000000, 18000000, 18500000, 18500000, 19000000, 19000000, 19500000,
		17500000, 18000000, 18500000, 19000000, 19500000, 19500000, 20000000, 20000000,
	}
	for i := 0; i < 17; i++ {
		num := 41 + i
		status := "Available"
		if num == 43 {
			status = "Sold"
		} else if num == 48 {
			status = "Reserved"
		}
		var x, y int
		if i < 9 {
			x = 104 + i*89
			y = 510
		} else {
			x = 148 + (i-9)*92
			y = 574
		}
		features := "Quiet inner-road position,Green corridor"
		if i%4 == 0 {
			features = "Tea farms,Quiet inner-road position"
		} else if i%4 == 3 {
			features = "City view,Quiet inner-road position"
		}
		plots = append(plots, models.Plot{
			PlotNumber:   num,
			Status:       status,
			Collection:   "Select",
			SizeCategory: "Half acre",
			AreaSqm:      2023,
			PriceKES:     selectPrices[i],
			Features:     features,
			Description:  fmt.Sprintf("Plot %d offers an accessible entry into Treesongs along the landscaped tree-lined boulevard and serene inner roads.", num),
			MapX:         x,
			MapY:         y,
			MapW:         74,
			MapH:         50,
		})
	}

	if err := db.Create(&plots).Error; err != nil {
		return err
	}
	log.Printf("Seeded %d Treesongs Estate plots successfully.", len(plots))
	return nil
}
