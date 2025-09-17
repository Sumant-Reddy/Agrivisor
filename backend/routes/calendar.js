const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const router = express.Router();

// Cache for crop calendar data
const calendarCache = new Map();

// Get crop calendar
router.get('/crops', async (req, res) => {
  try {
    const { crop, state, season } = req.query;

    const cacheKey = `calendar_${crop || 'all'}_${state || 'all'}_${season || 'all'}`;
    const cached = calendarCache.get(cacheKey);

    if (cached) {
      return res.json({
        success: true,
        data: cached,
        cached: true
      });
    }

    // Load crop calendar data
    const calendarData = await loadCropCalendarData();

    let filteredData = calendarData;

    // Apply filters
    if (crop) {
      filteredData = filteredData.filter(item => 
        item.crop.toLowerCase().includes(crop.toLowerCase())
      );
    }

    if (state) {
      filteredData = filteredData.filter(item => 
        item.regions.some(region => 
          region.toLowerCase().includes(state.toLowerCase())
        )
      );
    }

    if (season) {
      filteredData = filteredData.filter(item => 
        item.season.toLowerCase().includes(season.toLowerCase())
      );
    }

    // Cache the result
    calendarCache.set(cacheKey, filteredData);

    res.json({
      success: true,
      data: filteredData,
      cached: false
    });

  } catch (error) {
    console.error('Crop calendar error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch crop calendar',
      error: error.message
    });
  }
});

// Get specific crop details
router.get('/crops/:cropName', async (req, res) => {
  try {
    const { cropName } = req.params;
    const { state } = req.query;

    const calendarData = await loadCropCalendarData();
    
    const crop = calendarData.find(item => 
      item.crop.toLowerCase() === cropName.toLowerCase()
    );

    if (!crop) {
      return res.status(404).json({
        success: false,
        message: 'Crop not found'
      });
    }

    // Filter by state if provided
    let cropDetails = { ...crop };
    if (state) {
      cropDetails.regions = crop.regions.filter(region => 
        region.toLowerCase().includes(state.toLowerCase())
      );
    }

    res.json({
      success: true,
      data: cropDetails
    });

  } catch (error) {
    console.error('Crop details error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch crop details',
      error: error.message
    });
  }
});

// Get seasonal recommendations
router.get('/seasonal', async (req, res) => {
  try {
    const { month, state } = req.query;

    if (!month) {
      return res.status(400).json({
        success: false,
        message: 'Month is required (1-12)'
      });
    }

    const monthNum = parseInt(month);
    if (monthNum < 1 || monthNum > 12) {
      return res.status(400).json({
        success: false,
        message: 'Month must be between 1 and 12'
      });
    }

    const calendarData = await loadCropCalendarData();
    
    // Determine season based on month
    let season;
    if (monthNum >= 3 && monthNum <= 5) season = 'spring';
    else if (monthNum >= 6 && monthNum <= 8) season = 'summer';
    else if (monthNum >= 9 && monthNum <= 11) season = 'autumn';
    else season = 'winter';

    // Filter crops for the season
    let seasonalCrops = calendarData.filter(crop => {
      const plantingMonth = crop.plantingMonth;
      const harvestingMonth = crop.harvestingMonth;
      
      return (plantingMonth === monthNum || 
              (plantingMonth <= monthNum && harvestingMonth >= monthNum));
    });

    // Filter by state if provided
    if (state) {
      seasonalCrops = seasonalCrops.filter(crop => 
        crop.regions.some(region => 
          region.toLowerCase().includes(state.toLowerCase())
        )
      );
    }

    res.json({
      success: true,
      data: {
        month: monthNum,
        season,
        state: state || 'all',
        crops: seasonalCrops.map(crop => ({
          crop: crop.crop,
          variety: crop.variety,
          plantingMonth: crop.plantingMonth,
          harvestingMonth: crop.harvestingMonth,
          duration: crop.duration,
          regions: crop.regions
        }))
      }
    });

  } catch (error) {
    console.error('Seasonal recommendations error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch seasonal recommendations',
      error: error.message
    });
  }
});

// Get crop varieties
router.get('/varieties', async (req, res) => {
  try {
    const { crop } = req.query;

    if (!crop) {
      return res.status(400).json({
        success: false,
        message: 'Crop name is required'
      });
    }

    const calendarData = await loadCropCalendarData();
    
    const cropData = calendarData.find(item => 
      item.crop.toLowerCase() === crop.toLowerCase()
    );

    if (!cropData) {
      return res.status(404).json({
        success: false,
        message: 'Crop not found'
      });
    }

    res.json({
      success: true,
      data: {
        crop: cropData.crop,
        varieties: cropData.varieties || []
      }
    });

  } catch (error) {
    console.error('Crop varieties error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch crop varieties',
      error: error.message
    });
  }
});

// Helper function to load crop calendar data
async function loadCropCalendarData() {
  try {
    const dataPath = path.join(__dirname, '../../data/crop-calendar.json');
    const data = await fs.readFile(dataPath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Failed to load crop calendar data:', error.message);
    // Return sample data if file not found
    return [
      {
        crop: 'Rice',
        variety: 'Basmati',
        season: 'Kharif',
        plantingMonth: 6,
        harvestingMonth: 10,
        duration: 120,
        regions: ['Punjab', 'Haryana', 'Uttar Pradesh'],
        varieties: ['Pusa Basmati 1121', 'Pusa Basmati 1509', 'Pusa Basmati 1718'],
        soilType: 'Clay loam',
        waterRequirement: 'High',
        temperature: { min: 20, max: 35 },
        rainfall: { min: 1000, max: 2000 }
      },
      {
        crop: 'Wheat',
        variety: 'Durum',
        season: 'Rabi',
        plantingMonth: 11,
        harvestingMonth: 4,
        duration: 150,
        regions: ['Punjab', 'Haryana', 'Uttar Pradesh', 'Madhya Pradesh'],
        varieties: ['HD 2967', 'PBW 343', 'DBW 17'],
        soilType: 'Well-drained loam',
        waterRequirement: 'Medium',
        temperature: { min: 10, max: 25 },
        rainfall: { min: 500, max: 1000 }
      }
    ];
  }
}

module.exports = router;
