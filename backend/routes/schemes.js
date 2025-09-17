const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const router = express.Router();

// Cache for schemes data
const schemesCache = new Map();

// Get government schemes
router.get('/', async (req, res) => {
  try {
    const { state, category, status, limit = 20 } = req.query;

    const cacheKey = `schemes_${state || 'all'}_${category || 'all'}_${status || 'all'}_${limit}`;
    const cached = schemesCache.get(cacheKey);

    if (cached) {
      return res.json({
        success: true,
        data: cached,
        cached: true
      });
    }

    // Load schemes data
    const schemesData = await loadSchemesData();

    let filteredSchemes = schemesData;

    // Apply filters
    if (state) {
      filteredSchemes = filteredSchemes.filter(scheme => 
        scheme.eligibleStates.includes(state) || 
        scheme.eligibleStates.includes('All India')
      );
    }

    if (category) {
      filteredSchemes = filteredSchemes.filter(scheme => 
        scheme.category.toLowerCase().includes(category.toLowerCase())
      );
    }

    if (status) {
      filteredSchemes = filteredSchemes.filter(scheme => 
        scheme.status.toLowerCase() === status.toLowerCase()
      );
    }

    // Limit results
    filteredSchemes = filteredSchemes.slice(0, parseInt(limit));

    // Cache the result
    schemesCache.set(cacheKey, filteredSchemes);

    res.json({
      success: true,
      data: filteredSchemes,
      cached: false
    });

  } catch (error) {
    console.error('Schemes error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch schemes',
      error: error.message
    });
  }
});

// Get scheme by ID
router.get('/:schemeId', async (req, res) => {
  try {
    const { schemeId } = req.params;

    const schemesData = await loadSchemesData();
    
    const scheme = schemesData.find(s => s.id === schemeId);

    if (!scheme) {
      return res.status(404).json({
        success: false,
        message: 'Scheme not found'
      });
    }

    res.json({
      success: true,
      data: scheme
    });

  } catch (error) {
    console.error('Scheme details error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch scheme details',
      error: error.message
    });
  }
});

// Search schemes
router.get('/search/:query', async (req, res) => {
  try {
    const { query } = req.params;
    const { state, limit = 10 } = req.query;

    if (!query || query.length < 3) {
      return res.status(400).json({
        success: false,
        message: 'Search query must be at least 3 characters long'
      });
    }

    const schemesData = await loadSchemesData();
    
    const searchResults = schemesData.filter(scheme => {
      const searchText = `${scheme.name} ${scheme.description} ${scheme.category} ${scheme.benefits.join(' ')}`.toLowerCase();
      const queryLower = query.toLowerCase();
      
      return searchText.includes(queryLower);
    });

    // Filter by state if provided
    let filteredResults = searchResults;
    if (state) {
      filteredResults = searchResults.filter(scheme => 
        scheme.eligibleStates.includes(state) || 
        scheme.eligibleStates.includes('All India')
      );
    }

    // Limit results
    filteredResults = filteredResults.slice(0, parseInt(limit));

    res.json({
      success: true,
      data: {
        query,
        state: state || 'all',
        results: filteredResults,
        total: filteredResults.length
      }
    });

  } catch (error) {
    console.error('Scheme search error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to search schemes',
      error: error.message
    });
  }
});

// Get scheme categories
router.get('/meta/categories', async (req, res) => {
  try {
    const schemesData = await loadSchemesData();
    
    const categories = [...new Set(schemesData.map(scheme => scheme.category))];
    const states = [...new Set(schemesData.flatMap(scheme => scheme.eligibleStates))];
    const statuses = [...new Set(schemesData.map(scheme => scheme.status))];

    res.json({
      success: true,
      data: {
        categories: categories.sort(),
        states: states.sort(),
        statuses: statuses.sort()
      }
    });

  } catch (error) {
    console.error('Scheme metadata error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch scheme metadata',
      error: error.message
    });
  }
});

// Get schemes by category
router.get('/category/:category', async (req, res) => {
  try {
    const { category } = req.params;
    const { state, limit = 20 } = req.query;

    const schemesData = await loadSchemesData();
    
    let categorySchemes = schemesData.filter(scheme => 
      scheme.category.toLowerCase() === category.toLowerCase()
    );

    // Filter by state if provided
    if (state) {
      categorySchemes = categorySchemes.filter(scheme => 
        scheme.eligibleStates.includes(state) || 
        scheme.eligibleStates.includes('All India')
      );
    }

    // Limit results
    categorySchemes = categorySchemes.slice(0, parseInt(limit));

    res.json({
      success: true,
      data: {
        category,
        state: state || 'all',
        schemes: categorySchemes,
        total: categorySchemes.length
      }
    });

  } catch (error) {
    console.error('Category schemes error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch category schemes',
      error: error.message
    });
  }
});

// Helper function to load schemes data
async function loadSchemesData() {
  try {
    const dataPath = path.join(__dirname, '../../data/government-schemes.json');
    const data = await fs.readFile(dataPath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Failed to load schemes data:', error.message);
    // Return sample data if file not found
    return [
      {
        id: 'pm-kisan-1',
        name: 'Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)',
        description: 'Direct income support scheme for farmers',
        category: 'Income Support',
        status: 'Active',
        eligibleStates: ['All India'],
        benefits: [
          '₹6,000 per year in three equal installments',
          'Direct transfer to bank account',
          'No middlemen involved'
        ],
        eligibility: [
          'Small and marginal farmers',
          'Landholding up to 2 hectares',
          'Valid bank account'
        ],
        applicationProcess: [
          'Visit nearest Common Service Centre (CSC)',
          'Submit required documents',
          'Get registered in PM-KISAN portal'
        ],
        requiredDocuments: [
          'Aadhaar card',
          'Land records',
          'Bank account details'
        ],
        contactInfo: {
          helpline: '1800-180-1551',
          website: 'https://pmkisan.gov.in',
          email: 'pmkisan@nic.in'
        },
        lastUpdated: '2024-01-01'
      },
      {
        id: 'soil-health-card-2',
        name: 'Soil Health Card Scheme',
        description: 'Provides soil health cards to farmers',
        category: 'Soil Health',
        status: 'Active',
        eligibleStates: ['All India'],
        benefits: [
          'Free soil testing',
          'Nutrient recommendations',
          'Improved crop yield'
        ],
        eligibility: [
          'All farmers',
          'Landholding of any size'
        ],
        applicationProcess: [
          'Contact nearest soil testing lab',
          'Submit soil sample',
          'Receive soil health card'
        ],
        requiredDocuments: [
          'Land ownership proof',
          'Aadhaar card'
        ],
        contactInfo: {
          helpline: '1800-180-1551',
          website: 'https://soilhealth.dac.gov.in'
        },
        lastUpdated: '2024-01-01'
      }
    ];
  }
}

module.exports = router;
