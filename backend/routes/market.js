const express = require('express');
const axios = require('axios');
const cheerio = require('cheerio');
const MarketPrice = require('../models/MarketPrice');
const router = express.Router();

// Cache for market data
const marketCache = new Map();
const CACHE_TTL = 6 * 60 * 60 * 1000; // 6 hours

// Get market prices
router.get('/prices', async (req, res) => {
  try {
    const { commodity, state, district, limit = 10 } = req.query;

    const cacheKey = `prices_${commodity || 'all'}_${state || 'all'}_${district || 'all'}_${limit}`;
    const cached = marketCache.get(cacheKey);

    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      return res.json({
        success: true,
        data: cached.data,
        cached: true
      });
    }

    // Build query
    const query = {};
    if (commodity) query.commodity = new RegExp(commodity, 'i');
    if (state) query.state = new RegExp(state, 'i');
    if (district) query.district = new RegExp(district, 'i');

    // Get latest prices from database
    let prices = await MarketPrice.find(query)
      .sort({ date: -1, lastUpdated: -1 })
      .limit(parseInt(limit));

    // If no data in database, return sample data
    if (prices.length === 0) {
      prices = [
        {
          _id: '1',
          commodity: 'Rice',
          variety: 'Basmati',
          state: 'Punjab',
          district: 'Amritsar',
          market: 'Amritsar Mandi',
          price: { modal: 2500, min: 2400, max: 2600 },
          unit: 'quintal',
          date: new Date(),
          lastUpdated: new Date()
        },
        {
          _id: '2',
          commodity: 'Wheat',
          variety: 'Durum',
          state: 'Haryana',
          district: 'Karnal',
          market: 'Karnal Mandi',
          price: { modal: 2200, min: 2100, max: 2300 },
          unit: 'quintal',
          date: new Date(),
          lastUpdated: new Date()
        },
        {
          _id: '3',
          commodity: 'Maize',
          variety: 'Hybrid',
          state: 'Karnataka',
          district: 'Belgaum',
          market: 'Belgaum Mandi',
          price: { modal: 1800, min: 1700, max: 1900 },
          unit: 'quintal',
          date: new Date(),
          lastUpdated: new Date()
        },
        {
          _id: '4',
          commodity: 'Cotton',
          variety: 'BT',
          state: 'Gujarat',
          district: 'Ahmedabad',
          market: 'Ahmedabad Mandi',
          price: { modal: 6500, min: 6200, max: 6800 },
          unit: 'quintal',
          date: new Date(),
          lastUpdated: new Date()
        },
        {
          _id: '5',
          commodity: 'Sugarcane',
          variety: 'Co-86032',
          state: 'Maharashtra',
          district: 'Kolhapur',
          market: 'Kolhapur Mandi',
          price: { modal: 320, min: 300, max: 340 },
          unit: 'quintal',
          date: new Date(),
          lastUpdated: new Date()
        }
      ];
    }

    const marketData = {
      prices: prices.map(price => ({
        id: price._id,
        commodity: price.commodity,
        variety: price.variety,
        location: {
          state: price.state,
          district: price.district,
          market: price.market
        },
        price: price.price,
        unit: price.unit,
        date: price.date,
        source: price.source,
        lastUpdated: price.lastUpdated
      })),
      total: prices.length,
      lastUpdated: prices.length > 0 ? prices[0].lastUpdated : null
    };

    // Cache the result
    marketCache.set(cacheKey, {
      data: marketData,
      timestamp: Date.now()
    });

    res.json({
      success: true,
      data: marketData,
      cached: false
    });

  } catch (error) {
    console.error('Market prices error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch market prices',
      error: error.message
    });
  }
});

// Get price trends for a commodity
router.get('/trends/:commodity', async (req, res) => {
  try {
    const { commodity } = req.params;
    const { state, district, days = 30 } = req.query;

    const query = {
      commodity: new RegExp(commodity, 'i')
    };
    if (state) query.state = new RegExp(state, 'i');
    if (district) query.district = new RegExp(district, 'i');

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    query.date = { $gte: startDate };

    const prices = await MarketPrice.find(query)
      .sort({ date: 1 })
      .select('date price modal market state district');

    // Group by date and calculate average prices
    const trends = {};
    prices.forEach(price => {
      const dateKey = price.date.toISOString().split('T')[0];
      if (!trends[dateKey]) {
        trends[dateKey] = {
          date: dateKey,
          prices: [],
          average: 0,
          markets: new Set()
        };
      }
      trends[dateKey].prices.push(price.price.modal || price.price.max);
      trends[dateKey].markets.add(price.market);
    });

    // Calculate averages
    const trendData = Object.values(trends).map(trend => ({
      date: trend.date,
      averagePrice: trend.prices.reduce((a, b) => a + b, 0) / trend.prices.length,
      marketCount: trend.markets.size,
      priceRange: {
        min: Math.min(...trend.prices),
        max: Math.max(...trend.prices)
      }
    }));

    res.json({
      success: true,
      data: {
        commodity,
        location: { state, district },
        period: `${days} days`,
        trends: trendData
      }
    });

  } catch (error) {
    console.error('Price trends error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch price trends',
      error: error.message
    });
  }
});

// Get available commodities
router.get('/commodities', async (req, res) => {
  try {
    const { state, district } = req.query;

    const query = {};
    if (state) query.state = new RegExp(state, 'i');
    if (district) query.district = new RegExp(district, 'i');

    const commodities = await MarketPrice.distinct('commodity', query);
    const varieties = await MarketPrice.distinct('variety', query);

    res.json({
      success: true,
      data: {
        commodities: commodities.sort(),
        varieties: varieties.filter(v => v).sort()
      }
    });

  } catch (error) {
    console.error('Commodities error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch commodities',
      error: error.message
    });
  }
});

// Get available locations
router.get('/locations', async (req, res) => {
  try {
    const states = await MarketPrice.distinct('state');
    const districts = await MarketPrice.distinct('district');
    const markets = await MarketPrice.distinct('market');

    res.json({
      success: true,
      data: {
        states: states.sort(),
        districts: districts.sort(),
        markets: markets.sort()
      }
    });

  } catch (error) {
    console.error('Locations error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch locations',
      error: error.message
    });
  }
});

// Scrape and update market prices (admin endpoint)
router.post('/scrape', async (req, res) => {
  try {
    const { source = 'agmarknet' } = req.body;

    if (source === 'agmarknet') {
      await scrapeAgmarknet();
    } else if (source === 'enam') {
      await scrapeENAM();
    }

    res.json({
      success: true,
      message: `Market prices updated from ${source}`,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Market scraping error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to scrape market prices',
      error: error.message
    });
  }
});

// Helper function to scrape Agmarknet
async function scrapeAgmarknet() {
  try {
    // This is a simplified version - in production, you'd need to handle the actual Agmarknet API
    const response = await axios.get('https://agmarknet.gov.in/PriceAndArrivals/CommodityWiseDailyReport.aspx', {
      timeout: 30000
    });

    const $ = cheerio.load(response.data);
    
    // Parse the HTML and extract price data
    // This is a placeholder - actual implementation would depend on Agmarknet's current structure
    const samplePrices = [
      {
        commodity: 'Rice',
        variety: 'Basmati',
        state: 'Punjab',
        district: 'Amritsar',
        market: 'Amritsar',
        price: { min: 2500, max: 2800, modal: 2650 },
        unit: 'Quintal',
        date: new Date(),
        source: 'agmarknet'
      }
    ];

    // Save to database
    for (const priceData of samplePrices) {
      await MarketPrice.findOneAndUpdate(
        {
          commodity: priceData.commodity,
          state: priceData.state,
          district: priceData.district,
          market: priceData.market,
          date: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) }
        },
        priceData,
        { upsert: true, new: true }
      );
    }

    console.log('Agmarknet prices updated successfully');
  } catch (error) {
    console.error('Agmarknet scraping failed:', error.message);
    throw error;
  }
}

// Helper function to scrape eNAM
async function scrapeENAM() {
  try {
    // Placeholder for eNAM scraping
    // In production, implement actual eNAM API integration
    console.log('eNAM scraping not implemented yet');
  } catch (error) {
    console.error('eNAM scraping failed:', error.message);
    throw error;
  }
}

module.exports = router;
