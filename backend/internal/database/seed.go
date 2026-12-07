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

	reserved := map[int]bool{13: true, 14: true, 21: true, 25: true, 48: true}
	toDevelop := map[int]bool{1: true, 2: true, 3: true, 4: true, 5: true, 6: true, 7: true, 8: true, 10: true}
	estateAcre := map[int]bool{21: true, 22: true, 53: true, 54: true, 55: true, 56: true, 57: true}

	plots := make([]models.Plot, 0, 57)

	for num := 1; num <= 57; num++ {
		status := "Available"
		if toDevelop[num] {
			status = "To be developed"
		} else if num == 37 {
			status = "Booked"
		} else if num == 43 {
			status = "Sold"
		} else if reserved[num] {
			status = "Reserved"
		}

		collection := "Select"
		sizeCat := "Half acre"
		area := 2023
		var price int64
		features := "Green corridor"
		desc := ""

		switch {
		case num <= 9:
			collection = "Bungalow House"
			price = 0
			if num == 9 {
				area = 2114
				features = "Water feature"
				desc = "Plot 9 overlooks the tranquil estate ponds along the landscaped southern edge."
			} else if num >= 6 {
				features = "Water feature"
				desc = fmt.Sprintf("Plot %d is designated for a bespoke bungalow residence near the estate ponds.", num)
			} else {
				features = "Tea farms"
				desc = fmt.Sprintf("Plot %d is designated for a private bungalow home bordering the western tea hills.", num)
			}

		case estateAcre[num]:
			collection = "Estate Acre"
			sizeCat = "Larger / full acre"
			area = 4047
			price = 66000000 + int64((num%5)*1000000)
			if num == 21 || num == 22 {
				features = "Water feature, Privacy"
				desc = fmt.Sprintf("Plot %d is a rare full-acre waterfront sanctuary beside the estate ponds and green ridge.", num)
			} else {
				features = "City view, Privacy"
				desc = fmt.Sprintf("Plot %d is an elevated full-acre parcel with sweeping highland privacy and Nairobi views.", num)
			}

		case (num >= 10 && num <= 20) || (num >= 33 && num <= 38):
			collection = "Select"
			if num == 10 {
				price = 0
				features = "Green corridor"
			} else if num == 11 {
				price = 19000000
				features = "Green corridor"
			} else if num == 12 {
				price = 20000000
				features = "Tea farms, Green corridor"
			} else if num == 20 {
				sizeCat = "Larger / full acre"
				area = 2650
				price = 20000000
				features = "Water feature, Tea farms"
			} else {
				price = 17500000 + int64((num%6)*500000)
				if num == 13 || num == 18 || num == 19 || num == 35 || num == 36 {
					features = "Tea farms, Quiet inner-road position"
				} else {
					features = "Green corridor, Quiet inner-road position"
				}
			}
			desc = fmt.Sprintf("Plot %d sits along the landscaped boulevard and quiet internal roads of Treesongs.", num)

		case (num >= 23 && num <= 32) || num == 39:
			collection = "Premier"
			price = 22000000 + int64((num%7)*500000)
			if num == 23 || num == 27 || num == 31 {
				features = "City view, Privacy"
			} else {
				features = "Green corridor, City view"
			}
			desc = fmt.Sprintf("Plot %d offers a well-placed half-acre position with elevated contours and open outlook.", num)

		default: // 40..52 -> 13 Signature plots
			collection = "Signature"
			price = 30000000 + int64((num%6)*1000000)
			if num <= 44 {
				features = "Tea farms, Privacy"
			} else {
				features = "City view, Privacy, Green corridor"
			}
			desc = fmt.Sprintf("Plot %d combines Treesongs' strongest blend of panoramic view, buffered privacy, and setting.", num)
		}

		plots = append(plots, models.Plot{
			PlotNumber:   num,
			Status:       status,
			Collection:   collection,
			SizeCategory: sizeCat,
			AreaSqm:      area,
			PriceKES:     price,
			Features:     features,
			Description:  desc,
			MapX:         0,
			MapY:         0,
			MapW:         0,
			MapH:         0,
		})
	}

	if err := db.Create(&plots).Error; err != nil {
		return err
	}
	log.Printf("Seeded %d Treesongs Estate plots successfully.", len(plots))
	return nil
}
