const express = require('express');
const User = require('../models/User');
const Reminder = require('../models/Reminder');
const router = express.Router();

// Get user profile
router.get('/profile/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId).select('-__v');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: user
    });

  } catch (error) {
    console.error('Get user profile error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user profile',
      error: error.message
    });
  }
});

// Create or update user profile
router.post('/profile', async (req, res) => {
  try {
    const { telegramId, phone, name, language, location, crops, preferences } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Name is required'
      });
    }

    // Check if user exists by telegramId or phone
    let user = null;
    if (telegramId) {
      user = await User.findOne({ telegramId });
    } else if (phone) {
      user = await User.findOne({ phone });
    }

    if (user) {
      // Update existing user
      const updateData = {};
      if (name) updateData.name = name;
      if (language) updateData.language = language;
      if (location) updateData.location = location;
      if (crops) updateData.crops = crops;
      if (preferences) updateData.preferences = { ...user.preferences, ...preferences };

      user = await User.findByIdAndUpdate(
        user._id,
        updateData,
        { new: true, runValidators: true }
      );
    } else {
      // Create new user
      user = await User.create({
        telegramId,
        phone,
        name,
        language: language || 'en',
        location,
        crops: crops || [],
        preferences: preferences || {
          weatherAlerts: true,
          marketAlerts: true,
          schemeAlerts: true,
          voiceEnabled: false
        }
      });
    }

    res.json({
      success: true,
      data: user
    });

  } catch (error) {
    console.error('Create/update user error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to create/update user profile',
      error: error.message
    });
  }
});

// Get user reminders
router.get('/:userId/reminders', async (req, res) => {
  try {
    const { userId } = req.params;
    const { status, type, limit = 20 } = req.query;

    const query = { user: userId };
    if (status) query.status = status;
    if (type) query.type = type;

    const reminders = await Reminder.find(query)
      .sort({ scheduledDate: 1 })
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: reminders
    });

  } catch (error) {
    console.error('Get reminders error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch reminders',
      error: error.message
    });
  }
});

// Create reminder
router.post('/:userId/reminders', async (req, res) => {
  try {
    const { userId } = req.params;
    const { type, title, description, scheduledDate, crop, location, notificationChannels } = req.body;

    if (!type || !title || !scheduledDate) {
      return res.status(400).json({
        success: false,
        message: 'Type, title, and scheduled date are required'
      });
    }

    const reminder = await Reminder.create({
      user: userId,
      type,
      title,
      description,
      scheduledDate: new Date(scheduledDate),
      crop,
      location,
      notificationChannels: notificationChannels || ['telegram'],
      status: 'pending'
    });

    res.json({
      success: true,
      data: reminder
    });

  } catch (error) {
    console.error('Create reminder error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to create reminder',
      error: error.message
    });
  }
});

// Update reminder
router.put('/reminders/:reminderId', async (req, res) => {
  try {
    const { reminderId } = req.params;
    const updateData = req.body;

    const reminder = await Reminder.findByIdAndUpdate(
      reminderId,
      updateData,
      { new: true, runValidators: true }
    );

    if (!reminder) {
      return res.status(404).json({
        success: false,
        message: 'Reminder not found'
      });
    }

    res.json({
      success: true,
      data: reminder
    });

  } catch (error) {
    console.error('Update reminder error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to update reminder',
      error: error.message
    });
  }
});

// Delete reminder
router.delete('/reminders/:reminderId', async (req, res) => {
  try {
    const { reminderId } = req.params;

    const reminder = await Reminder.findByIdAndDelete(reminderId);

    if (!reminder) {
      return res.status(404).json({
        success: false,
        message: 'Reminder not found'
      });
    }

    res.json({
      success: true,
      message: 'Reminder deleted successfully'
    });

  } catch (error) {
    console.error('Delete reminder error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to delete reminder',
      error: error.message
    });
  }
});

// Get user crops
router.get('/:userId/crops', async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId).select('crops');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: user.crops
    });

  } catch (error) {
    console.error('Get user crops error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user crops',
      error: error.message
    });
  }
});

// Add crop to user
router.post('/:userId/crops', async (req, res) => {
  try {
    const { userId } = req.params;
    const { name, variety, plantingDate, expectedHarvest } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Crop name is required'
      });
    }

    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const newCrop = {
      name,
      variety,
      plantingDate: plantingDate ? new Date(plantingDate) : null,
      expectedHarvest: expectedHarvest ? new Date(expectedHarvest) : null
    };

    user.crops.push(newCrop);
    await user.save();

    res.json({
      success: true,
      data: user.crops
    });

  } catch (error) {
    console.error('Add crop error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to add crop',
      error: error.message
    });
  }
});

// Update user preferences
router.put('/:userId/preferences', async (req, res) => {
  try {
    const { userId } = req.params;
    const preferences = req.body;

    const user = await User.findByIdAndUpdate(
      userId,
      { preferences: { ...user.preferences, ...preferences } },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: user.preferences
    });

  } catch (error) {
    console.error('Update preferences error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to update preferences',
      error: error.message
    });
  }
});

// Get user statistics
router.get('/:userId/stats', async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get reminder statistics
    const reminderStats = await Reminder.aggregate([
      { $match: { user: user._id } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // Get crop statistics
    const cropStats = {
      totalCrops: user.crops.length,
      activeCrops: user.crops.filter(crop => 
        crop.plantingDate && crop.expectedHarvest && 
        new Date() >= crop.plantingDate && new Date() <= crop.expectedHarvest
      ).length
    };

    res.json({
      success: true,
      data: {
        user: {
          id: user._id,
          name: user.name,
          language: user.language,
          subscription: user.subscription
        },
        crops: cropStats,
        reminders: reminderStats.reduce((acc, stat) => {
          acc[stat._id] = stat.count;
          return acc;
        }, {}),
        preferences: user.preferences
      }
    });

  } catch (error) {
    console.error('Get user stats error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user statistics',
      error: error.message
    });
  }
});

module.exports = router;
