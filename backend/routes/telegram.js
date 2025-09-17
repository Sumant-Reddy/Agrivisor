const express = require('express');
const TelegramBot = require('node-telegram-bot-api');
const User = require('../models/User');
const Reminder = require('../models/Reminder');
const router = express.Router();

// Initialize Telegram Bot
const bot = new TelegramBot(process.env.TELEGRAM_BOT_TOKEN, { polling: false });

// Webhook endpoint for Telegram
router.post('/', async (req, res) => {
  try {
    const update = req.body;
    
    if (update.message) {
      await handleMessage(update.message);
    } else if (update.callback_query) {
      await handleCallbackQuery(update.callback_query);
    }

    res.status(200).send('OK');
  } catch (error) {
    console.error('Telegram webhook error:', error.message);
    res.status(500).send('Error');
  }
});

// Handle incoming messages
async function handleMessage(message) {
  try {
    const chatId = message.chat.id;
    const text = message.text;
    const userId = message.from.id;

    // Get or create user
    let user = await User.findOne({ telegramId: userId.toString() });
    if (!user) {
      user = await User.create({
        telegramId: userId.toString(),
        name: message.from.first_name || 'User',
        language: 'en'
      });
    }

    // Handle commands
    if (text.startsWith('/')) {
      await handleCommand(chatId, text, user);
    } else {
      await handleTextMessage(chatId, text, user);
    }

  } catch (error) {
    console.error('Handle message error:', error.message);
  }
}

// Handle commands
async function handleCommand(chatId, command, user) {
  try {
    const [cmd, ...args] = command.split(' ');

    switch (cmd) {
      case '/start':
        await sendWelcomeMessage(chatId, user);
        break;
      
      case '/weather':
        await handleWeatherCommand(chatId, args, user);
        break;
      
      case '/market':
        await handleMarketCommand(chatId, args, user);
        break;
      
      case '/calendar':
        await handleCalendarCommand(chatId, args, user);
        break;
      
      case '/schemes':
        await handleSchemesCommand(chatId, args, user);
        break;
      
      case '/pests':
        await handlePestsCommand(chatId, args, user);
        break;
      
      case '/soil':
        await handleSoilCommand(chatId, args, user);
        break;
      
      case '/reminders':
        await handleRemindersCommand(chatId, user);
        break;
      
      case '/profile':
        await handleProfileCommand(chatId, user);
        break;
      
      case '/help':
        await sendHelpMessage(chatId, user);
        break;
      
      case '/language':
        await handleLanguageCommand(chatId, args, user);
        break;
      
      default:
        await bot.sendMessage(chatId, 'Unknown command. Use /help to see available commands.');
    }

  } catch (error) {
    console.error('Handle command error:', error.message);
    await bot.sendMessage(chatId, 'Sorry, an error occurred. Please try again.');
  }
}

// Handle text messages (for Q&A)
async function handleTextMessage(chatId, text, user) {
  try {
    // Simple keyword-based responses for now
    // In production, you'd use AI/NLP for better responses
    
    const responses = {
      'weather': 'Use /weather command to get weather forecast for your location.',
      'price': 'Use /market command to check crop prices.',
      'crop': 'Use /calendar command to get crop calendar information.',
      'scheme': 'Use /schemes command to find government schemes.',
      'pest': 'Use /pests command to get pest and disease information.',
      'soil': 'Use /soil command to get soil advice.',
      'fertilizer': 'Use /soil command for fertilizer recommendations.'
    };

    let response = 'I can help you with agricultural information. Use /help to see available commands.';
    
    for (const [keyword, reply] of Object.entries(responses)) {
      if (text.toLowerCase().includes(keyword)) {
        response = reply;
        break;
      }
    }

    await bot.sendMessage(chatId, response);

  } catch (error) {
    console.error('Handle text message error:', error.message);
  }
}

// Handle callback queries (inline keyboard buttons)
async function handleCallbackQuery(callbackQuery) {
  try {
    const chatId = callbackQuery.message.chat.id;
    const data = callbackQuery.data;

    await bot.answerCallbackQuery(callbackQuery.id);

    // Handle different callback data
    if (data.startsWith('lang_')) {
      const language = data.split('_')[1];
      await updateUserLanguage(chatId, language);
    } else if (data.startsWith('weather_')) {
      const location = data.split('_')[1];
      await sendWeatherInfo(chatId, location);
    }

  } catch (error) {
    console.error('Handle callback query error:', error.message);
  }
}

// Send welcome message
async function sendWelcomeMessage(chatId, user) {
  const welcomeText = `
🌾 Welcome to AgriVisor! 🌾

I'm your agricultural assistant. I can help you with:

🌤️ Weather forecasts
💰 Market prices
📅 Crop calendar
🏛️ Government schemes
🐛 Pest & disease info
🌱 Soil advice
⏰ Reminders

Use /help to see all available commands.

To get started, please set your location and language preferences.
  `;

  const keyboard = {
    reply_markup: {
      inline_keyboard: [
        [
          { text: '🇺🇸 English', callback_data: 'lang_en' },
          { text: '🇮🇳 हिन्दी', callback_data: 'lang_hi' }
        ],
        [
          { text: '🇮🇳 తెలుగు', callback_data: 'lang_te' },
          { text: '🇮🇳 தமிழ்', callback_data: 'lang_ta' }
        ]
      ]
    }
  };

  await bot.sendMessage(chatId, welcomeText, keyboard);
}

// Send help message
async function sendHelpMessage(chatId, user) {
  const helpText = `
📋 Available Commands:

/start - Start the bot
/help - Show this help message
/weather [location] - Get weather forecast
/market [crop] - Check crop prices
/calendar [crop] - Get crop calendar
/schemes [category] - Find government schemes
/pests [crop] - Get pest information
/soil [query] - Get soil advice
/reminders - Manage your reminders
/profile - View your profile
/language - Change language

💡 Tips:
• You can ask questions in natural language
• Use location names for weather and market data
• Set up reminders for important farming activities
  `;

  await bot.sendMessage(chatId, helpText);
}

// Handle weather command
async function handleWeatherCommand(chatId, args, user) {
  try {
    const location = args.join(' ') || 'Delhi';
    
    // In production, you'd call your weather API
    const weatherText = `
🌤️ Weather Forecast for ${location}

Today: 28°C, Partly Cloudy
Tomorrow: 30°C, Sunny
Day after: 26°C, Light Rain

💡 Farming Tips:
• Good weather for field preparation
• Consider irrigation if no rain expected
• Monitor for pest activity in warm weather
    `;

    await bot.sendMessage(chatId, weatherText);

  } catch (error) {
    console.error('Weather command error:', error.message);
    await bot.sendMessage(chatId, 'Sorry, could not fetch weather data.');
  }
}

// Handle market command
async function handleMarketCommand(chatId, args, user) {
  try {
    const crop = args.join(' ') || 'Rice';
    
    // In production, you'd call your market API
    const marketText = `
💰 Market Prices for ${crop}

Delhi: ₹2,650/quintal
Mumbai: ₹2,700/quintal
Kolkata: ₹2,580/quintal

📈 Trend: Prices are stable
💡 Recommendation: Good time to sell
    `;

    await bot.sendMessage(chatId, marketText);

  } catch (error) {
    console.error('Market command error:', error.message);
    await bot.sendMessage(chatId, 'Sorry, could not fetch market data.');
  }
}

// Handle calendar command
async function handleCalendarCommand(chatId, args, user) {
  try {
    const crop = args.join(' ') || 'Rice';
    
    const calendarText = `
📅 Crop Calendar for ${crop}

🌱 Planting: June - July
🌾 Harvesting: October - November
⏱️ Duration: 120 days

💡 Current Season Tips:
• Prepare seedbed now
• Ensure proper irrigation
• Monitor for pests
    `;

    await bot.sendMessage(chatId, calendarText);

  } catch (error) {
    console.error('Calendar command error:', error.message);
    await bot.sendMessage(chatId, 'Sorry, could not fetch calendar data.');
  }
}

// Handle schemes command
async function handleSchemesCommand(chatId, args, user) {
  try {
    const category = args.join(' ') || 'all';
    
    const schemesText = `
🏛️ Government Schemes

1. PM-KISAN
   • ₹6,000/year direct benefit
   • For small farmers

2. Soil Health Card
   • Free soil testing
   • Nutrient recommendations

3. Crop Insurance
   • Protection against losses
   • Weather-based coverage

Use /schemes [category] for more details.
    `;

    await bot.sendMessage(chatId, schemesText);

  } catch (error) {
    console.error('Schemes command error:', error.message);
    await bot.sendMessage(chatId, 'Sorry, could not fetch schemes data.');
  }
}

// Handle pests command
async function handlePestsCommand(chatId, args, user) {
  try {
    const crop = args.join(' ') || 'Rice';
    
    const pestsText = `
🐛 Common Pests for ${crop}

1. Aphids
   • Symptoms: Curled leaves, honeydew
   • Treatment: Neem oil spray

2. Stem Borer
   • Symptoms: Dead hearts, white heads
   • Treatment: Chemical insecticides

3. Leaf Folder
   • Symptoms: Rolled leaves
   • Treatment: Biological control

Use /pests [crop] for detailed information.
    `;

    await bot.sendMessage(chatId, pestsText);

  } catch (error) {
    console.error('Pests command error:', error.message);
    await bot.sendMessage(chatId, 'Sorry, could not fetch pest data.');
  }
}

// Handle soil command
async function handleSoilCommand(chatId, args, user) {
  try {
    const query = args.join(' ') || 'soil testing';
    
    const soilText = `
🌱 Soil Advice

For "${query}":

• Test soil pH and nutrients
• Add organic matter
• Use balanced fertilizers
• Practice crop rotation

💡 Recommendation:
Get soil tested every 2-3 years for optimal results.
    `;

    await bot.sendMessage(chatId, soilText);

  } catch (error) {
    console.error('Soil command error:', error.message);
    await bot.sendMessage(chatId, 'Sorry, could not fetch soil advice.');
  }
}

// Handle reminders command
async function handleRemindersCommand(chatId, user) {
  try {
    const reminders = await Reminder.find({ user: user._id, status: 'pending' })
      .sort({ scheduledDate: 1 })
      .limit(5);

    if (reminders.length === 0) {
      await bot.sendMessage(chatId, 'No pending reminders.');
      return;
    }

    let remindersText = '⏰ Your Reminders:\n\n';
    
    reminders.forEach((reminder, index) => {
      remindersText += `${index + 1}. ${reminder.title}\n`;
      remindersText += `   📅 ${reminder.scheduledDate.toDateString()}\n`;
      remindersText += `   📝 ${reminder.description || 'No description'}\n\n`;
    });

    await bot.sendMessage(chatId, remindersText);

  } catch (error) {
    console.error('Reminders command error:', error.message);
    await bot.sendMessage(chatId, 'Sorry, could not fetch reminders.');
  }
}

// Handle profile command
async function handleProfileCommand(chatId, user) {
  try {
    const profileText = `
👤 Your Profile

Name: ${user.name}
Language: ${user.language}
Location: ${user.location ? `${user.location.state}, ${user.location.district}` : 'Not set'}
Crops: ${user.crops.length} registered

Preferences:
• Weather Alerts: ${user.preferences.weatherAlerts ? '✅' : '❌'}
• Market Alerts: ${user.preferences.marketAlerts ? '✅' : '❌'}
• Scheme Alerts: ${user.preferences.schemeAlerts ? '✅' : '❌'}
• Voice Enabled: ${user.preferences.voiceEnabled ? '✅' : '❌'}
    `;

    await bot.sendMessage(chatId, profileText);

  } catch (error) {
    console.error('Profile command error:', error.message);
    await bot.sendMessage(chatId, 'Sorry, could not fetch profile.');
  }
}

// Handle language command
async function handleLanguageCommand(chatId, args, user) {
  try {
    const language = args[0];
    
    if (!language || !['en', 'hi', 'te', 'ta'].includes(language)) {
      const keyboard = {
        reply_markup: {
          inline_keyboard: [
            [
              { text: '🇺🇸 English', callback_data: 'lang_en' },
              { text: '🇮🇳 हिन्दी', callback_data: 'lang_hi' }
            ],
            [
              { text: '🇮🇳 తెలుగు', callback_data: 'lang_te' },
              { text: '🇮🇳 தமிழ்', callback_data: 'lang_ta' }
            ]
          ]
        }
      };

      await bot.sendMessage(chatId, 'Please select your language:', keyboard);
      return;
    }

    await updateUserLanguage(chatId, language);

  } catch (error) {
    console.error('Language command error:', error.message);
    await bot.sendMessage(chatId, 'Sorry, could not update language.');
  }
}

// Update user language
async function updateUserLanguage(chatId, language) {
  try {
    const user = await User.findOne({ telegramId: chatId.toString() });
    if (user) {
      user.language = language;
      await user.save();
    }

    const languageNames = {
      'en': 'English',
      'hi': 'हिन्दी',
      'te': 'తెలుగు',
      'ta': 'தமிழ்'
    };

    await bot.sendMessage(chatId, `Language updated to ${languageNames[language]}.`);

  } catch (error) {
    console.error('Update language error:', error.message);
  }
}

// Send weather info (callback handler)
async function sendWeatherInfo(chatId, location) {
  try {
    const weatherText = `
🌤️ Weather for ${location}

Current: 28°C, Partly Cloudy
Humidity: 65%
Wind: 10 km/h

Forecast:
• Tomorrow: 30°C, Sunny
• Day after: 26°C, Light Rain
    `;

    await bot.sendMessage(chatId, weatherText);

  } catch (error) {
    console.error('Send weather info error:', error.message);
  }
}

// Set webhook (admin endpoint)
router.post('/set-webhook', async (req, res) => {
  try {
    const webhookUrl = process.env.TELEGRAM_WEBHOOK_URL;
    
    if (!webhookUrl) {
      return res.status(400).json({
        success: false,
        message: 'Webhook URL not configured'
      });
    }

    await bot.setWebHook(webhookUrl);
    
    res.json({
      success: true,
      message: 'Webhook set successfully',
      url: webhookUrl
    });

  } catch (error) {
    console.error('Set webhook error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to set webhook',
      error: error.message
    });
  }
});

// Get webhook info (admin endpoint)
router.get('/webhook-info', async (req, res) => {
  try {
    const webhookInfo = await bot.getWebHookInfo();
    
    res.json({
      success: true,
      data: webhookInfo
    });

  } catch (error) {
    console.error('Get webhook info error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to get webhook info',
      error: error.message
    });
  }
});

module.exports = router;
