'use client';

import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { 
  CloudIcon, 
  CurrencyDollarIcon, 
  CalendarIcon, 
  DocumentTextIcon,
  BeakerIcon,
  BugAntIcon,
  MicrophoneIcon,
  SpeakerWaveIcon
} from '@heroicons/react/24/outline';
import WeatherWidget from '../components/WeatherWidget';
import MarketWidget from '../components/MarketWidget';
import QuickActions from '../components/QuickActions';
import VoiceInterface from '../components/VoiceInterface';
import OfflineIndicator from '../components/OfflineIndicator';
import LanguageSwitcher from '../components/LanguageSwitcher';

export default function HomePage() {
  const { t } = useTranslation();
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const features = [
    {
      id: 'weather',
      icon: CloudIcon,
      title: t('home.features.weather.title'),
      description: t('home.features.weather.description'),
      href: '/weather',
      color: 'bg-blue-500',
    },
    {
      id: 'market',
      icon: CurrencyDollarIcon,
      title: t('home.features.market.title'),
      description: t('home.features.market.description'),
      href: '/market',
      color: 'bg-green-500',
    },
    {
      id: 'calendar',
      icon: CalendarIcon,
      title: t('home.features.calendar.title'),
      description: t('home.features.calendar.description'),
      href: '/calendar',
      color: 'bg-yellow-500',
    },
    {
      id: 'schemes',
      icon: DocumentTextIcon,
      title: t('home.features.schemes.title'),
      description: t('home.features.schemes.description'),
      href: '/schemes',
      color: 'bg-purple-500',
    },
    {
      id: 'soil',
      icon: BeakerIcon,
      title: t('home.features.soil.title'),
      description: t('home.features.soil.description'),
      href: '/soil',
      color: 'bg-orange-500',
    },
    {
      id: 'pests',
      icon: BugAntIcon,
      title: t('home.features.pests.title'),
      description: t('home.features.pests.description'),
      href: '/pests',
      color: 'bg-red-500',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <OfflineIndicator isOnline={isOnline} />
      
      {/* Header */}
      <header className="gradient-bg text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">{t('home.title')}</h1>
              <p className="mt-2 text-green-100">{t('home.subtitle')}</p>
            </div>
            <div className="flex items-center space-x-4">
              <LanguageSwitcher />
              <div data-voice-interface>
                <VoiceInterface />
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Quick Actions */}
        <QuickActions />

        {/* Weather and Market Widgets */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <WeatherWidget />
          <MarketWidget />
        </div>

        {/* Features Grid */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            {t('home.quickActions.title')}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="card hover:shadow-lg transition-shadow duration-200 cursor-pointer group"
                onClick={() => window.location.href = feature.href}
              >
                <div className="flex items-center mb-4">
                  <div className={`p-3 rounded-lg ${feature.color} text-white mr-4 group-hover:scale-110 transition-transform duration-200`}>
                    <feature.icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 group-hover:text-primary-600 transition-colors duration-200">
                    {feature.title}
                  </h3>
                </div>
                <p className="text-gray-600 text-sm leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Voice Interface Section */}
        <div className="card bg-gradient-to-r from-primary-50 to-secondary-50 border-primary-200">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Voice Assistant
              </h3>
              <p className="text-gray-600 text-sm">
                Ask questions about farming, weather, or market prices using voice commands
              </p>
            </div>
            <div className="flex space-x-2">
              <button 
                className="btn-primary p-3 rounded-full hover:bg-primary-600 transition-colors"
                onClick={() => {
                  // Trigger voice interface
                  const voiceInterface = document.querySelector('[data-voice-interface]');
                  if (voiceInterface) {
                    voiceInterface.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
              >
                <MicrophoneIcon className="h-5 w-5" />
              </button>
              <button 
                className="btn-secondary p-3 rounded-full hover:bg-secondary-600 transition-colors"
                onClick={() => {
                  // Trigger text-to-speech
                  if ('speechSynthesis' in window) {
                    const utterance = new SpeechSynthesisUtterance('Welcome to AgriVisor. How can I help you today?');
                    speechSynthesis.speak(utterance);
                  }
                }}
              >
                <SpeakerWaveIcon className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-lg font-semibold mb-4">AgriVisor</h3>
              <p className="text-gray-400 text-sm">
                Your comprehensive agricultural advisor for modern farming.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Features</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>Weather Forecast</li>
                <li>Market Prices</li>
                <li>Crop Calendar</li>
                <li>Government Schemes</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>Help Center</li>
                <li>Contact Us</li>
                <li>Feedback</li>
                <li>FAQ</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Languages</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>English</li>
                <li>हिन्दी</li>
                <li>తెలుగు</li>
                <li>தமிழ்</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
            <p>&copy; 2024 AgriVisor. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
