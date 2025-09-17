const express = require('express');
const axios = require('axios');
const router = express.Router();

// Cache for weather data (in-memory for free tier)
const weatherCache = new Map();
const CACHE_TTL = 30 * 60 * 1000; // 30 minutes

// Get current weather
router.get('/current', async (req, res) => {
  try {
    const { latitude, longitude } = req.query;

    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: 'Latitude and longitude are required'
      });
    }

    const cacheKey = `current_${latitude},${longitude}`;
    const cached = weatherCache.get(cacheKey);

    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      return res.json({
        success: true,
        data: cached.data,
        cached: true
      });
    }

    const response = await axios.get(`https://api.open-meteo.com/v1/forecast`, {
      params: {
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        current: 'temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code',
        timezone: 'auto'
      }
    });

    const weatherData = {
      location: {
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude)
      },
      current: {
        temperature: response.data.current.temperature_2m,
        humidity: response.data.current.relative_humidity_2m,
        precipitation: response.data.current.precipitation,
        windSpeed: response.data.current.wind_speed_10m,
        weatherCode: response.data.current.weather_code
      }
    };

    // Cache the data
    weatherCache.set(cacheKey, {
      data: weatherData,
      timestamp: Date.now()
    });

    res.json({
      success: true,
      data: weatherData
    });
  } catch (error) {
    console.error('Weather API error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch weather data'
    });
  }
});

// Get weather forecast
router.get('/forecast', async (req, res) => {
  try {
    const { latitude, longitude, days = 7 } = req.query;

    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: 'Latitude and longitude are required'
      });
    }

    const cacheKey = `${latitude},${longitude},${days}`;
    const cached = weatherCache.get(cacheKey);

    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      return res.json({
        success: true,
        data: cached.data,
        cached: true
      });
    }

    const response = await axios.get(`https://api.open-meteo.com/v1/forecast`, {
      params: {
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        daily: 'temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,humidity_2m_max',
        timezone: 'auto',
        forecast_days: parseInt(days)
      }
    });

    const weatherData = {
      location: {
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude)
      },
      forecast: response.data.daily.time.map((date, index) => ({
        date,
        temperature: {
          max: response.data.daily.temperature_2m_max[index],
          min: response.data.daily.temperature_2m_min[index]
        },
        precipitation: {
          sum: response.data.daily.precipitation_sum[index],
          probability: response.data.daily.precipitation_probability_max[index]
        },
        wind: {
          speed: response.data.daily.wind_speed_10m_max[index]
        },
        humidity: response.data.daily.humidity_2m_max[index]
      }))
    };

    // Cache the result
    weatherCache.set(cacheKey, {
      data: weatherData,
      timestamp: Date.now()
    });

    res.json({
      success: true,
      data: weatherData,
      cached: false
    });

  } catch (error) {
    console.error('Weather API error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch weather data',
      error: error.message
    });
  }
});

// Get current weather
router.get('/current', async (req, res) => {
  try {
    const { latitude, longitude } = req.query;

    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: 'Latitude and longitude are required'
      });
    }

    const cacheKey = `current_${latitude},${longitude}`;
    const cached = weatherCache.get(cacheKey);

    if (cached && Date.now() - cached.timestamp < 10 * 60 * 1000) { // 10 minutes cache
      return res.json({
        success: true,
        data: cached.data,
        cached: true
      });
    }

    const response = await axios.get(`https://api.open-meteo.com/v1/forecast`, {
      params: {
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        current: 'temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code',
        timezone: 'auto'
      }
    });

    const currentWeather = {
      location: {
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude)
      },
      current: {
        temperature: response.data.current.temperature_2m,
        humidity: response.data.current.relative_humidity_2m,
        precipitation: response.data.current.precipitation,
        windSpeed: response.data.current.wind_speed_10m,
        weatherCode: response.data.current.weather_code,
        timestamp: new Date().toISOString()
      }
    };

    // Cache the result
    weatherCache.set(cacheKey, {
      data: currentWeather,
      timestamp: Date.now()
    });

    res.json({
      success: true,
      data: currentWeather,
      cached: false
    });

  } catch (error) {
    console.error('Current weather API error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch current weather',
      error: error.message
    });
  }
});

// Get weather alerts
router.get('/alerts', async (req, res) => {
  try {
    const { latitude, longitude } = req.query;

    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: 'Latitude and longitude are required'
      });
    }

    // Get 7-day forecast to check for extreme weather
    const response = await axios.get(`https://api.open-meteo.com/v1/forecast`, {
      params: {
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        daily: 'temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max',
        timezone: 'auto',
        forecast_days: 7
      }
    });

    const alerts = [];
    const today = new Date();

    response.data.daily.time.forEach((date, index) => {
      const maxTemp = response.data.daily.temperature_2m_max[index];
      const minTemp = response.data.daily.temperature_2m_min[index];
      const precipitation = response.data.daily.precipitation_sum[index];
      const windSpeed = response.data.daily.wind_speed_10m_max[index];

      // Temperature alerts
      if (maxTemp > 40) {
        alerts.push({
          type: 'heat_wave',
          severity: 'high',
          date,
          message: `High temperature warning: ${maxTemp}°C expected`,
          recommendation: 'Avoid outdoor activities during peak hours. Ensure adequate irrigation.'
        });
      }

      if (minTemp < 5) {
        alerts.push({
          type: 'frost',
          severity: 'high',
          date,
          message: `Frost warning: ${minTemp}°C expected`,
          recommendation: 'Protect sensitive crops with covers or heating.'
        });
      }

      // Precipitation alerts
      if (precipitation > 50) {
        alerts.push({
          type: 'heavy_rain',
          severity: 'medium',
          date,
          message: `Heavy rainfall expected: ${precipitation}mm`,
          recommendation: 'Ensure proper drainage and avoid field work.'
        });
      }

      // Wind alerts
      if (windSpeed > 15) {
        alerts.push({
          type: 'strong_wind',
          severity: 'medium',
          date,
          message: `Strong winds expected: ${windSpeed} m/s`,
          recommendation: 'Secure loose equipment and structures.'
        });
      }
    });

    res.json({
      success: true,
      data: {
        location: {
          latitude: parseFloat(latitude),
          longitude: parseFloat(longitude)
        },
        alerts,
        generatedAt: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Weather alerts error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to generate weather alerts',
      error: error.message
    });
  }
});

// Get weather alerts
router.get('/alerts', async (req, res) => {
  try {
    const { latitude, longitude } = req.query;

    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: 'Latitude and longitude are required'
      });
    }

    const cacheKey = `alerts_${latitude},${longitude}`;
    const cached = weatherCache.get(cacheKey);

    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      return res.json({
        success: true,
        data: cached.data,
        cached: true
      });
    }

    // For demo purposes, return sample alerts
    // In production, you would integrate with weather alert services
    const alerts = [
      {
        id: 1,
        type: 'heat_wave',
        severity: 'medium',
        message: 'High temperature expected. Stay hydrated and avoid outdoor activities during peak hours.',
        recommendation: 'Water your crops early morning or late evening.',
        date: new Date().toISOString()
      },
      {
        id: 2,
        type: 'heavy_rain',
        severity: 'high',
        message: 'Heavy rainfall expected in the next 24 hours.',
        recommendation: 'Ensure proper drainage and protect sensitive crops.',
        date: new Date().toISOString()
      }
    ];

    const alertData = {
      location: {
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude)
      },
      alerts: alerts
    };

    // Cache the data
    weatherCache.set(cacheKey, {
      data: alertData,
      timestamp: Date.now()
    });

    res.json({
      success: true,
      data: alertData
    });
  } catch (error) {
    console.error('Weather alerts error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch weather alerts'
    });
  }
});

module.exports = router;
