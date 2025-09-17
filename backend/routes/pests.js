const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const router = express.Router();

// Cache for pest data
const pestCache = new Map();

// Get pest and disease information
router.get('/', async (req, res) => {
  try {
    const { crop, symptom, pest, limit = 20 } = req.query;

    const cacheKey = `pests_${crop || 'all'}_${symptom || 'all'}_${pest || 'all'}_${limit}`;
    const cached = pestCache.get(cacheKey);

    if (cached) {
      return res.json({
        success: true,
        data: cached,
        cached: true
      });
    }

    // Load pest data
    const pestData = await loadPestData();

    let filteredPests = pestData;

    // Apply filters
    if (crop) {
      filteredPests = filteredPests.filter(pest => 
        pest.affectedCrops.some(c => 
          c.toLowerCase().includes(crop.toLowerCase())
        )
      );
    }

    if (symptom) {
      filteredPests = filteredPests.filter(pest => 
        pest.symptoms.some(s => 
          s.toLowerCase().includes(symptom.toLowerCase())
        )
      );
    }

    if (pest) {
      filteredPests = filteredPests.filter(p => 
        p.name.toLowerCase().includes(pest.toLowerCase()) ||
        p.scientificName.toLowerCase().includes(pest.toLowerCase())
      );
    }

    // Limit results
    filteredPests = filteredPests.slice(0, parseInt(limit));

    // Cache the result
    pestCache.set(cacheKey, filteredPests);

    res.json({
      success: true,
      data: filteredPests,
      cached: false
    });

  } catch (error) {
    console.error('Pest data error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch pest data',
      error: error.message
    });
  }
});

// Get pest by ID
router.get('/:pestId', async (req, res) => {
  try {
    const { pestId } = req.params;

    const pestData = await loadPestData();
    
    const pest = pestData.find(p => p.id === pestId);

    if (!pest) {
      return res.status(404).json({
        success: false,
        message: 'Pest not found'
      });
    }

    res.json({
      success: true,
      data: pest
    });

  } catch (error) {
    console.error('Pest details error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch pest details',
      error: error.message
    });
  }
});

// Search pests by symptoms
router.post('/diagnose', async (req, res) => {
  try {
    const { symptoms, crop, location } = req.body;

    if (!symptoms || !Array.isArray(symptoms) || symptoms.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Symptoms array is required'
      });
    }

    const pestData = await loadPestData();
    
    // Simple symptom matching algorithm
    const matches = pestData.map(pest => {
      let score = 0;
      const matchedSymptoms = [];

      symptoms.forEach(symptom => {
        const symptomLower = symptom.toLowerCase();
        pest.symptoms.forEach(pestSymptom => {
          if (pestSymptom.toLowerCase().includes(symptomLower) ||
              symptomLower.includes(pestSymptom.toLowerCase())) {
            score++;
            matchedSymptoms.push(pestSymptom);
          }
        });
      });

      return {
        pest,
        score,
        matchedSymptoms,
        confidence: score / symptoms.length
      };
    }).filter(match => match.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    // Filter by crop if provided
    let filteredMatches = matches;
    if (crop) {
      filteredMatches = matches.filter(match => 
        match.pest.affectedCrops.some(c => 
          c.toLowerCase().includes(crop.toLowerCase())
        )
      );
    }

    res.json({
      success: true,
      data: {
        symptoms,
        crop: crop || 'all',
        location: location || 'all',
        matches: filteredMatches.map(match => ({
          pest: {
            id: match.pest.id,
            name: match.pest.name,
            scientificName: match.pest.scientificName,
            type: match.pest.type
          },
          confidence: match.confidence,
          matchedSymptoms: match.matchedSymptoms,
          treatment: match.pest.treatment,
          prevention: match.pest.prevention
        })),
        total: filteredMatches.length
      }
    });

  } catch (error) {
    console.error('Pest diagnosis error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to diagnose pest',
      error: error.message
    });
  }
});

// Get treatment recommendations
router.get('/:pestId/treatment', async (req, res) => {
  try {
    const { pestId } = req.params;
    const { organic = false } = req.query;

    const pestData = await loadPestData();
    
    const pest = pestData.find(p => p.id === pestId);

    if (!pest) {
      return res.status(404).json({
        success: false,
        message: 'Pest not found'
      });
    }

    let treatments = pest.treatment;
    
    // Filter for organic treatments if requested
    if (organic) {
      treatments = treatments.filter(treatment => 
        treatment.type === 'organic' || treatment.type === 'biological'
      );
    }

    res.json({
      success: true,
      data: {
        pest: {
          id: pest.id,
          name: pest.name,
          scientificName: pest.scientificName
        },
        treatments,
        organic: organic === 'true'
      }
    });

  } catch (error) {
    console.error('Treatment error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch treatment recommendations',
      error: error.message
    });
  }
});

// Get prevention methods
router.get('/:pestId/prevention', async (req, res) => {
  try {
    const { pestId } = req.params;

    const pestData = await loadPestData();
    
    const pest = pestData.find(p => p.id === pestId);

    if (!pest) {
      return res.status(404).json({
        success: false,
        message: 'Pest not found'
      });
    }

    res.json({
      success: true,
      data: {
        pest: {
          id: pest.id,
          name: pest.name,
          scientificName: pest.scientificName
        },
        prevention: pest.prevention,
        culturalPractices: pest.culturalPractices || []
      }
    });

  } catch (error) {
    console.error('Prevention error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch prevention methods',
      error: error.message
    });
  }
});

// Get pests by crop
router.get('/crop/:cropName', async (req, res) => {
  try {
    const { cropName } = req.params;
    const { season } = req.query;

    const pestData = await loadPestData();
    
    let cropPests = pestData.filter(pest => 
      pest.affectedCrops.some(crop => 
        crop.toLowerCase().includes(cropName.toLowerCase())
      )
    );

    // Filter by season if provided
    if (season) {
      cropPests = cropPests.filter(pest => 
        !pest.seasonalActivity || 
        pest.seasonalActivity.includes(season.toLowerCase())
      );
    }

    res.json({
      success: true,
      data: {
        crop: cropName,
        season: season || 'all',
        pests: cropPests.map(pest => ({
          id: pest.id,
          name: pest.name,
          scientificName: pest.scientificName,
          type: pest.type,
          severity: pest.severity,
          seasonalActivity: pest.seasonalActivity,
          symptoms: pest.symptoms.slice(0, 3) // Show first 3 symptoms
        })),
        total: cropPests.length
      }
    });

  } catch (error) {
    console.error('Crop pests error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch crop pests',
      error: error.message
    });
  }
});

// Helper function to load pest data
async function loadPestData() {
  try {
    const dataPath = path.join(__dirname, '../../data/pest-guide.json');
    const data = await fs.readFile(dataPath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Failed to load pest data:', error.message);
    // Return sample data if file not found
    return [
      {
        id: 'aphid-1',
        name: 'Aphids',
        scientificName: 'Aphidoidea',
        type: 'Insect',
        severity: 'Medium',
        affectedCrops: ['Rice', 'Wheat', 'Cotton', 'Vegetables'],
        symptoms: [
          'Curled and distorted leaves',
          'Sticky honeydew on leaves',
          'Black sooty mold',
          'Stunted plant growth',
          'Yellowing of leaves'
        ],
        seasonalActivity: ['spring', 'summer'],
        treatment: [
          {
            type: 'organic',
            method: 'Neem oil spray',
            dosage: '2-3ml per liter of water',
            frequency: 'Weekly for 3-4 weeks',
            description: 'Apply neem oil solution to affected plants'
          },
          {
            type: 'chemical',
            method: 'Imidacloprid',
            dosage: '0.5ml per liter of water',
            frequency: 'As needed',
            description: 'Systemic insecticide for aphid control'
          }
        ],
        prevention: [
          'Use reflective mulches',
          'Plant trap crops like marigold',
          'Encourage natural predators',
          'Avoid over-fertilization with nitrogen'
        ],
        culturalPractices: [
          'Crop rotation',
          'Proper spacing between plants',
          'Regular field monitoring',
          'Remove weeds that host aphids'
        ]
      },
      {
        id: 'blight-1',
        name: 'Late Blight',
        scientificName: 'Phytophthora infestans',
        type: 'Fungal Disease',
        severity: 'High',
        affectedCrops: ['Potato', 'Tomato'],
        symptoms: [
          'Water-soaked lesions on leaves',
          'White mold on underside of leaves',
          'Dark brown spots on stems',
          'Rapid plant death',
          'Tuber rot in storage'
        ],
        seasonalActivity: ['monsoon', 'autumn'],
        treatment: [
          {
            type: 'chemical',
            method: 'Copper fungicide',
            dosage: '2-3g per liter of water',
            frequency: 'Every 7-10 days',
            description: 'Preventive spray before disease onset'
          },
          {
            type: 'organic',
            method: 'Bordeaux mixture',
            dosage: '1% solution',
            frequency: 'Weekly',
            description: 'Traditional copper-based fungicide'
          }
        ],
        prevention: [
          'Use disease-free seed',
          'Avoid overhead irrigation',
          'Proper field drainage',
          'Crop rotation with non-host crops'
        ],
        culturalPractices: [
          'Plant resistant varieties',
          'Remove infected plant debris',
          'Avoid working in wet fields',
          'Proper storage conditions'
        ]
      }
    ];
  }
}

module.exports = router;
