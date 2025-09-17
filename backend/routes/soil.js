const express = require('express');
const { ChromaClient } = require('chromadb');
const fs = require('fs').promises;
const path = require('path');
const router = express.Router();

// Initialize ChromaDB client
const chroma = new ChromaClient();

// Cache for soil data
const soilCache = new Map();

// Get soil advice using semantic search
router.post('/advice', async (req, res) => {
  try {
    const { query, location, crop, soilType } = req.body;

    if (!query) {
      return res.status(400).json({
        success: false,
        message: 'Query is required'
      });
    }

    const cacheKey = `soil_${query}_${location || 'all'}_${crop || 'all'}_${soilType || 'all'}`;
    const cached = soilCache.get(cacheKey);

    if (cached) {
      return res.json({
        success: true,
        data: cached,
        cached: true
      });
    }

    // Load soil knowledge base
    const soilData = await loadSoilData();
    
    // Perform semantic search
    const results = await performSemanticSearch(query, soilData, {
      location,
      crop,
      soilType
    });

    const advice = {
      query,
      context: { location, crop, soilType },
      recommendations: results.map(result => ({
        title: result.title,
        content: result.content,
        relevance: result.relevance,
        category: result.category,
        source: result.source
      })),
      generatedAt: new Date().toISOString()
    };

    // Cache the result
    soilCache.set(cacheKey, advice);

    res.json({
      success: true,
      data: advice,
      cached: false
    });

  } catch (error) {
    console.error('Soil advice error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to get soil advice',
      error: error.message
    });
  }
});

// Get soil test recommendations
router.get('/test-recommendations', async (req, res) => {
  try {
    const { crop, soilType, region } = req.query;

    const soilData = await loadSoilData();
    
    // Find relevant test recommendations
    const recommendations = soilData.testRecommendations.filter(rec => {
      let matches = true;
      
      if (crop) {
        matches = matches && rec.suitableCrops.includes(crop);
      }
      
      if (soilType) {
        matches = matches && rec.soilTypes.includes(soilType);
      }
      
      if (region) {
        matches = matches && rec.regions.includes(region);
      }
      
      return matches;
    });

    res.json({
      success: true,
      data: {
        context: { crop, soilType, region },
        recommendations: recommendations.map(rec => ({
          testName: rec.testName,
          description: rec.description,
          frequency: rec.frequency,
          cost: rec.cost,
          benefits: rec.benefits,
          suitableCrops: rec.suitableCrops,
          soilTypes: rec.soilTypes
        }))
      }
    });

  } catch (error) {
    console.error('Soil test recommendations error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch soil test recommendations',
      error: error.message
    });
  }
});

// Get fertilizer recommendations
router.get('/fertilizer', async (req, res) => {
  try {
    const { crop, soilType, season, region } = req.query;

    if (!crop) {
      return res.status(400).json({
        success: false,
        message: 'Crop is required'
      });
    }

    const soilData = await loadSoilData();
    
    // Find fertilizer recommendations
    const recommendations = soilData.fertilizerRecommendations.filter(rec => {
      let matches = rec.crops.includes(crop);
      
      if (soilType) {
        matches = matches && rec.soilTypes.includes(soilType);
      }
      
      if (season) {
        matches = matches && rec.seasons.includes(season);
      }
      
      if (region) {
        matches = matches && rec.regions.includes(region);
      }
      
      return matches;
    });

    res.json({
      success: true,
      data: {
        context: { crop, soilType, season, region },
        recommendations: recommendations.map(rec => ({
          fertilizer: rec.fertilizer,
          type: rec.type,
          applicationRate: rec.applicationRate,
          timing: rec.timing,
          method: rec.method,
          benefits: rec.benefits,
          precautions: rec.precautions
        }))
      }
    });

  } catch (error) {
    console.error('Fertilizer recommendations error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch fertilizer recommendations',
      error: error.message
    });
  }
});

// Get soil improvement techniques
router.get('/improvement', async (req, res) => {
  try {
    const { soilType, problem, region } = req.query;

    const soilData = await loadSoilData();
    
    let techniques = soilData.improvementTechniques;
    
    // Filter by soil type
    if (soilType) {
      techniques = techniques.filter(tech => 
        tech.suitableSoilTypes.includes(soilType)
      );
    }
    
    // Filter by problem
    if (problem) {
      techniques = techniques.filter(tech => 
        tech.addressesProblems.includes(problem)
      );
    }
    
    // Filter by region
    if (region) {
      techniques = techniques.filter(tech => 
        tech.suitableRegions.includes(region)
      );
    }

    res.json({
      success: true,
      data: {
        context: { soilType, problem, region },
        techniques: techniques.map(tech => ({
          name: tech.name,
          description: tech.description,
          benefits: tech.benefits,
          implementation: tech.implementation,
          cost: tech.cost,
          timeToEffect: tech.timeToEffect,
          suitableSoilTypes: tech.suitableSoilTypes,
          addressesProblems: tech.addressesProblems
        }))
      }
    });

  } catch (error) {
    console.error('Soil improvement error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch soil improvement techniques',
      error: error.message
    });
  }
});

// Helper function to perform semantic search
async function performSemanticSearch(query, soilData, context = {}) {
  try {
    // Simple keyword-based search for now
    // In production, you'd use a proper embedding model
    const queryLower = query.toLowerCase();
    const results = [];
    
    // Search in general advice
    soilData.generalAdvice.forEach(advice => {
      const content = `${advice.title} ${advice.content}`.toLowerCase();
      if (content.includes(queryLower)) {
        results.push({
          ...advice,
          relevance: calculateRelevance(queryLower, content),
          category: 'general'
        });
      }
    });
    
    // Search in fertilizer recommendations
    soilData.fertilizerRecommendations.forEach(rec => {
      const content = `${rec.fertilizer} ${rec.benefits.join(' ')}`.toLowerCase();
      if (content.includes(queryLower)) {
        results.push({
          title: `Fertilizer: ${rec.fertilizer}`,
          content: rec.benefits.join('. '),
          relevance: calculateRelevance(queryLower, content),
          category: 'fertilizer',
          source: 'fertilizer_recommendations'
        });
      }
    });
    
    // Sort by relevance
    results.sort((a, b) => b.relevance - a.relevance);
    
    return results.slice(0, 5); // Return top 5 results
    
  } catch (error) {
    console.error('Semantic search error:', error.message);
    return [];
  }
}

// Helper function to calculate relevance score
function calculateRelevance(query, content) {
  const queryWords = query.split(' ');
  const contentWords = content.split(' ');
  
  let matches = 0;
  queryWords.forEach(word => {
    if (contentWords.includes(word)) {
      matches++;
    }
  });
  
  return matches / queryWords.length;
}

// Helper function to load soil data
async function loadSoilData() {
  try {
    const dataPath = path.join(__dirname, '../../data/soil-knowledge.json');
    const data = await fs.readFile(dataPath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Failed to load soil data:', error.message);
    // Return sample data if file not found
    return {
      generalAdvice: [
        {
          title: 'Soil Testing Importance',
          content: 'Regular soil testing helps determine nutrient levels and pH balance for optimal crop growth.',
          category: 'testing'
        }
      ],
      testRecommendations: [
        {
          testName: 'Basic Soil Test',
          description: 'Tests pH, N, P, K levels',
          frequency: 'Annually',
          cost: '₹500-1000',
          benefits: ['Nutrient optimization', 'Cost savings'],
          suitableCrops: ['Rice', 'Wheat', 'Maize'],
          soilTypes: ['All'],
          regions: ['All India']
        }
      ],
      fertilizerRecommendations: [
        {
          fertilizer: 'Urea',
          type: 'Nitrogen',
          crops: ['Rice', 'Wheat'],
          soilTypes: ['All'],
          seasons: ['Kharif', 'Rabi'],
          regions: ['All India'],
          applicationRate: '100-150 kg/ha',
          timing: 'At planting and top dressing',
          method: 'Broadcast or band placement',
          benefits: ['Promotes vegetative growth', 'Increases yield'],
          precautions: ['Avoid over-application', 'Split application recommended']
        }
      ],
      improvementTechniques: [
        {
          name: 'Organic Matter Addition',
          description: 'Adding compost or manure to improve soil structure',
          benefits: ['Better water retention', 'Improved nutrient availability'],
          implementation: 'Apply 5-10 tons/ha annually',
          cost: 'Low to Medium',
          timeToEffect: '3-6 months',
          suitableSoilTypes: ['All'],
          addressesProblems: ['Poor structure', 'Low fertility'],
          suitableRegions: ['All India']
        }
      ]
    };
  }
}

module.exports = router;
