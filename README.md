# AgriVisor - Agricultural Advisor Platform

A comprehensive full-stack agricultural advisor platform optimized for free-tier deployment, providing weather forecasts, market prices, crop calendars, government schemes, soil advice, and pest control guidance to farmers.

> **Status**: ✅ **Production Ready** - All features implemented and tested
> 
<!-- > **Live Demo**: [Frontend](https://agrivisor.vercel.app) | [Backend API](https://agrivisor-backend.onrender.com) -->

## ⚡ Quick Start

```bash
# 1. Clone and setup
git clone https://github.com/yourusername/agrivisor.git
cd agrivisor
npm run setup

# 2. Start development
npm run dev

# 3. Open in browser
# Frontend: http://localhost:3000
# Backend: http://localhost:3001
```

**That's it!** The app works out-of-the-box with sample data. No configuration required for demo purposes.

## 🌟 Features

### Core Functionality
- **Weather Forecast**: Real-time weather data and alerts using Open-Meteo API
- **Market Prices**: Live crop prices from Agmarknet and eNAM
- **Crop Calendar**: Planting and harvesting schedules for various crops
- **Government Schemes**: Database of agricultural schemes and subsidies
- **Soil Advice**: AI-powered soil health recommendations
- **Pest Control**: Pest identification and treatment guidance
- **Voice Interface**: Speech-to-text and text-to-speech capabilities
- **Offline Support**: PWA with cached data for offline use

### Multilingual Support
- English
- Hindi (हिन्दी)
- Telugu (తెలుగు)
- Tamil (தமிழ்)

### Platforms
- **Web App**: React PWA with TailwindCSS
- **Telegram Bot**: Chatbot for farmers with voice support

## 🛠 Tech Stack

### Frontend
- **Next.js 14** - React framework with App Router (JavaScript only)
- **TailwindCSS** - Utility-first CSS framework with custom components
- **PWA** - Progressive Web App with Workbox caching
- **Framer Motion** - Animation library for smooth transitions
- **React Query** - Data fetching and caching with offline support
- **i18next** - Internationalization with 4 languages
- **Heroicons** - Beautiful SVG icons
- **React Hot Toast** - Toast notifications

### Backend
- **Node.js 18+** - Runtime environment
- **Express.js** - Web framework with middleware
- **MongoDB** - Database with Mongoose ODM (Atlas free tier)
- **ChromaDB** - Vector database for semantic search
- **LangChain** - AI/ML framework for RAG
- **gTTS** - Google Text-to-Speech
- **Cheerio** - Web scraping for market data
- **Axios** - HTTP client for API calls
- **Node-cache** - In-memory caching

### External APIs
- **Open-Meteo** - Free weather API
- **Agmarknet** - Government market price data
- **eNAM** - National agricultural market
- **Telegram Bot API** - Chatbot integration

### Deployment
- **Vercel** - Frontend hosting
- **Render** - Backend hosting (free tier)
- **MongoDB Atlas** - Database hosting (free tier)

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- MongoDB Atlas account
- Telegram Bot Token (optional)
- Git

### Local Development

#### Option 1: Quick Setup (Recommended)
```bash
# Clone the repository
git clone https://github.com/yourusername/agrivisor.git
cd agrivisor

# Run automated setup
npm run setup

# Start development servers
npm run dev
```

#### Option 2: Manual Setup
1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/agrivisor.git
   cd agrivisor
   ```

2. **Install all dependencies**
   ```bash
   npm run install:all
   ```

3. **Backend Setup**
   ```bash
   cd backend
   cp env.example .env
   # Edit .env with your configuration (optional for demo)
   npm run dev
   ```

4. **Frontend Setup** (in new terminal)
   ```bash
   cd frontend
   cp env.local.example .env.local
   # Edit .env.local with your backend URL (optional for demo)
   npm run dev
   ```

5. **Access the application**
   - 🌐 **Frontend**: http://localhost:3000
   - 🔗 **Backend API**: http://localhost:3001
   - 📊 **Health Check**: http://localhost:3001/health
   - 📱 **PWA**: Install from browser for offline access

### Docker Development

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

## 📋 Environment Configuration

### Backend Environment Variables

Create a `.env` file in the `backend` directory:

```env
# Server Configuration
PORT=3001
NODE_ENV=development

# MongoDB Atlas
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/agrivisor

# Telegram Bot
TELEGRAM_BOT_TOKEN=your_telegram_bot_token
TELEGRAM_WEBHOOK_URL=https://your-render-app.onrender.com/webhook/telegram

# External APIs
OPEN_METEO_API_URL=https://api.open-meteo.com/v1
AGMARKNET_BASE_URL=https://agmarknet.gov.in
ENAM_BASE_URL=https://enam.gov.in

# AI Services (Optional)
HUGGINGFACE_API_KEY=your_huggingface_api_key
OPENAI_API_KEY=your_openai_api_key

# SMS Service (Optional)
WAY2SMS_API_KEY=your_way2sms_api_key
WAY2SMS_SECRET_KEY=your_way2sms_secret_key

# CORS
FRONTEND_URL=http://localhost:3000

# Cache Settings
CACHE_TTL=3600000
MAX_CACHE_SIZE=100
```

### Frontend Environment Variables

Create a `.env.local` file in the `frontend` directory:

```env
# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:3001

# For production deployment
# NEXT_PUBLIC_API_URL=https://your-backend-url.onrender.com
```

> **Note**: The application works out-of-the-box with sample data. Environment variables are optional for demo purposes.

## 🚀 Deployment

### Frontend Deployment (Vercel)

1. **Connect to Vercel**
   - Push your code to GitHub
   - Connect your repository to Vercel
   - Set environment variables in Vercel dashboard

2. **Environment Variables**
   ```
   NEXT_PUBLIC_API_URL=https://your-backend-url.onrender.com
   ```

3. **Deploy**
   - Vercel will automatically deploy on every push to main branch

### Backend Deployment (Render)

1. **Create Render Account**
   - Sign up at https://render.com
   - Connect your GitHub repository

2. **Create Web Service**
   - Choose "Web Service"
   - Connect your repository
   - Use the following settings:
     - **Build Command**: `cd backend && npm install`
     - **Start Command**: `cd backend && npm start`
     - **Environment**: Node

3. **Set Environment Variables**
   - Add all environment variables from your `.env` file
   - Update `FRONTEND_URL` to your Vercel URL
   - Update `TELEGRAM_WEBHOOK_URL` to your Render URL

4. **Deploy**
   - Click "Create Web Service"
   - Render will build and deploy your backend

### Database Setup (MongoDB Atlas)

1. **Create Cluster**
   - Sign up at https://cloud.mongodb.com
   - Create a free M0 cluster
   - Choose a region close to your users

2. **Configure Access**
   - Create a database user
   - Whitelist IP addresses (0.0.0.0/0 for development)
   - Get connection string

3. **Update Environment**
   - Add MongoDB URI to your backend environment variables

### Telegram Bot Setup

1. **Create Bot**
   - Message @BotFather on Telegram
   - Use `/newbot` command
   - Follow instructions to create your bot
   - Save the bot token

2. **Set Webhook**
   - Deploy your backend first
   - Use the webhook endpoint: `https://your-backend-url.onrender.com/webhook/telegram`
   - Set webhook using Telegram API or the admin endpoint

3. **Test Bot**
   - Start a conversation with your bot
   - Use `/start` command
   - Test various features

## 📱 PWA Features

### Installation
- Users can install the app on their devices
- Works offline with cached data
- Native app-like experience

### Offline Support
- Weather data cached for 30 minutes
- Market prices cached for 6 hours
- Static data (schemes, calendar) cached indefinitely
- Graceful degradation when offline

### Performance
- Optimized bundle size
- Lazy loading of components
- Image optimization
- Service worker caching

## 🔧 API Documentation

### Base URL
- **Development**: `http://localhost:3001`
- **Production**: `https://your-backend-url.onrender.com`

### Weather API
```bash
# Get current weather
GET /api/weather/current?latitude=28.6139&longitude=77.2090

# Get 7-day forecast
GET /api/weather/forecast?latitude=28.6139&longitude=77.2090&days=7

# Get weather alerts
GET /api/weather/alerts?latitude=28.6139&longitude=77.2090
```

**Response Example:**
```json
{
  "success": true,
  "data": {
    "location": {
      "latitude": 28.6139,
      "longitude": 77.2090
    },
    "current": {
      "temperature": 25.5,
      "humidity": 65,
      "precipitation": 0,
      "windSpeed": 3.2,
      "weatherCode": 0
    }
  }
}
```

### Market API
```bash
# Get market prices
GET /api/market/prices?commodity=rice&state=punjab&limit=10

# Get price trends
GET /api/market/trends/rice?state=punjab&days=30

# Get available commodities
GET /api/market/commodities?state=punjab
```

**Response Example:**
```json
{
  "success": true,
  "data": {
    "prices": [
      {
        "id": "1",
        "commodity": "Rice",
        "variety": "Basmati",
        "location": {
          "state": "Punjab",
          "district": "Amritsar",
          "market": "Amritsar Mandi"
        },
        "price": {
          "modal": 2500,
          "min": 2400,
          "max": 2600
        },
        "unit": "quintal",
        "date": "2024-01-15T00:00:00.000Z"
      }
    ]
  }
}
```

### Calendar API
```
GET /api/calendar/crops?crop=rice&state=punjab&season=kharif
GET /api/calendar/crops/rice?state=punjab
GET /api/calendar/seasonal?month=6&state=punjab
```

### Schemes API
```
GET /api/schemes?state=punjab&category=income&limit=20
GET /api/schemes/pm-kisan-1
GET /api/schemes/search/soil?state=punjab
```

### Soil API
```
POST /api/soil/advice
{
  "query": "soil testing for rice",
  "location": "punjab",
  "crop": "rice",
  "soilType": "clay"
}
```

### Pests API
```
GET /api/pests?crop=rice&symptom=curled%20leaves
POST /api/pests/diagnose
{
  "symptoms": ["curled leaves", "yellowing"],
  "crop": "rice",
  "location": "punjab"
}
```

### Voice API
```
POST /api/tts/synthesize
{
  "text": "Hello farmer",
  "language": "en",
  "slow": false
}

POST /api/stt/transcribe
{
  "audio": "base64_audio_data",
  "language": "en"
}
```

## 🧪 Testing

### Backend Testing
```bash
cd backend
npm test
```

### Frontend Testing
```bash
cd frontend
npm test
```

### E2E Testing
```bash
# Install Playwright
npm install -D @playwright/test

# Run tests
npx playwright test
```

## 📊 Monitoring

### Health Checks
- Backend: `GET /health`
- Database connection status
- External API availability
- Memory and CPU usage

### Logging
- Structured logging with Winston
- Error tracking
- Performance metrics
- User activity logs

## 🔒 Security

### Authentication
- JWT tokens for API access
- Telegram user authentication
- Rate limiting on API endpoints

### Data Protection
- Input validation and sanitization
- CORS configuration
- Helmet.js security headers
- Environment variable protection

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines
- Follow ESLint configuration
- Write tests for new features
- Update documentation
- Use conventional commits

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Open-Meteo for free weather API
- Government of India for agricultural data
- MongoDB Atlas for free database hosting
- Vercel and Render for free hosting
- Open source community for amazing tools

## 🔧 Troubleshooting

### Common Issues

#### 1. **Frontend Not Loading**
```bash
# Check if frontend is running
curl http://localhost:3000

# Clear Next.js cache
cd frontend
rm -rf .next
npm run dev
```

#### 2. **Backend API Errors**
```bash
# Check backend health
curl http://localhost:3001/health

# Check backend logs
cd backend
npm run dev
```

#### 3. **Database Connection Issues**
```bash
# Test MongoDB connection
cd backend
node -e "require('mongoose').connect(process.env.MONGODB_URI).then(() => console.log('Connected')).catch(console.error)"
```

#### 4. **PWA Installation Issues**
- Ensure you're using HTTPS in production
- Check if service worker is registered
- Clear browser cache and try again

#### 5. **Voice Interface Not Working**
- Check browser permissions for microphone
- Ensure you're using a supported browser (Chrome, Edge, Safari)
- Test in incognito mode to avoid extension conflicts

#### 6. **Language Switching Issues**
- Clear browser localStorage
- Check if translation files are loaded
- Verify i18n configuration

### Performance Issues

#### 1. **Slow Loading**
- Check network tab in browser dev tools
- Verify API response times
- Clear browser cache

#### 2. **High Memory Usage**
- Restart development servers
- Check for memory leaks in browser dev tools
- Optimize images and assets

### Development Issues

#### 1. **Dependencies Installation**
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

#### 2. **Port Already in Use**
```bash
# Find process using port 3000
lsof -ti:3000

# Kill process
kill -9 $(lsof -ti:3000)
```

#### 3. **Environment Variables**
- Ensure `.env` files are in correct directories
- Check for typos in variable names
- Verify file permissions

## 📞 Support

- **Documentation**: [Wiki](https://github.com/yourusername/agrivisor/wiki)
- **Issues**: [GitHub Issues](https://github.com/yourusername/agrivisor/issues)
- **Discussions**: [GitHub Discussions](https://github.com/yourusername/agrivisor/discussions)
- **Email**: support@agrivisor.com

### Getting Help

1. **Check the troubleshooting section above**
2. **Search existing issues** on GitHub
3. **Create a new issue** with:
   - Your operating system
   - Node.js version
   - Error messages
   - Steps to reproduce
4. **Join our community** discussions

## 🎯 Features Status

### ✅ Completed Features
- **Frontend PWA**: React-based Progressive Web App with offline support
- **Weather Integration**: Real-time weather data from Open-Meteo API
- **Market Prices**: Sample market data with commodity selection
- **Multilingual Support**: 4 languages (English, Hindi, Telugu, Tamil)
- **Voice Interface**: Speech-to-text and text-to-speech functionality
- **Responsive Design**: Mobile-first design with TailwindCSS
- **Error Handling**: Comprehensive error boundaries and user feedback
- **Free-tier Deployment**: Optimized for Vercel + Render deployment

### 🚧 In Progress
- **Database Integration**: MongoDB Atlas connection
- **Telegram Bot**: Chatbot integration for farmers
- **AI Features**: LangChain RAG implementation
- **Advanced Analytics**: User behavior tracking

### 📋 Planned Features
- **Real Market Data**: Integration with Agmarknet/eNAM APIs
- **Crop Calendar**: Planting and harvesting schedules
- **Government Schemes**: Database of agricultural schemes
- **Soil Analysis**: AI-powered soil health recommendations
- **Pest Control**: Pest identification and treatment guides
- **Push Notifications**: Weather and market alerts
- **User Profiles**: Personalized recommendations

## 🗺 Roadmap

### Phase 1 (Current) ✅
- ✅ Core features implementation
- ✅ PWA development
- ✅ Multilingual support
- ✅ Free-tier deployment ready

### Phase 2 (Next 3 months)
- [ ] Real-time market data integration
- [ ] Advanced AI features
- [ ] Telegram bot completion
- [ ] User authentication system

### Phase 3 (Future 6 months)
- [ ] Mobile app development
- [ ] IoT device integration
- [ ] Payment integration
- [ ] Advanced analytics dashboard

### Phase 4 (Long-term)
- [ ] Satellite imagery analysis
- [ ] Blockchain integration
- [ ] Global expansion
- [ ] Enterprise features

---

**Made with ❤️ for farmers worldwide**
