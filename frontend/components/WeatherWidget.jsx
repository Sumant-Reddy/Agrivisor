'use client';

import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from 'react-query';
import { motion } from 'framer-motion';
import { 
  CloudIcon, 
  SunIcon, 
  BoltIcon, 
  ExclamationTriangleIcon,
  MapPinIcon,
  EyeIcon,
  ArrowUpIcon,
  ArrowDownIcon
} from '@heroicons/react/24/outline';
import { api } from '../lib/api';

export default function WeatherWidget() {
  const { t } = useTranslation();
  const [location, setLocation] = useState(null);
  const [alerts, setAlerts] = useState([]);

  // Get user location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lon: position.coords.longitude,
          });
        },
        (error) => {
          console.error('Error getting location:', error);
          // Default to Delhi coordinates
          setLocation({ lat: 28.6139, lon: 77.2090 });
        }
      );
    } else {
      // Default to Delhi coordinates
      setLocation({ lat: 28.6139, lon: 77.2090 });
    }
  }, []);

  // Fetch current weather
  const { data: weatherData, isLoading: weatherLoading, error: weatherError } = useQuery(
    ['weather', 'current', location],
    () => api.get(`/api/weather/current?latitude=${location?.lat}&longitude=${location?.lon}`),
    {
      enabled: !!location,
      staleTime: 10 * 60 * 1000, // 10 minutes
    }
  );

  // Fetch weather alerts
  const { data: alertsData, isLoading: alertsLoading } = useQuery(
    ['weather', 'alerts', location],
    () => api.get(`/api/weather/alerts?latitude=${location?.lat}&longitude=${location?.lon}`),
    {
      enabled: !!location,
      staleTime: 30 * 60 * 1000, // 30 minutes
    }
  );

  useEffect(() => {
    if (alertsData?.data?.alerts) {
      setAlerts(alertsData.data.alerts);
    }
  }, [alertsData]);

  const getWeatherIcon = (code) => {
    if (code >= 0 && code <= 3) return SunIcon;
    if (code >= 45 && code <= 48) return CloudIcon;
    if (code >= 51 && code <= 67) return CloudIcon;
    if (code >= 71 && code <= 77) return CloudIcon;
    if (code >= 80 && code <= 82) return CloudIcon;
    if (code >= 85 && code <= 86) return CloudIcon;
    if (code >= 95 && code <= 99) return BoltIcon;
    return SunIcon;
  };

  const getAlertIcon = (type) => {
    switch (type) {
      case 'heat_wave':
      case 'frost':
      case 'heavy_rain':
      case 'strong_wind':
        return ExclamationTriangleIcon;
      default:
        return ExclamationTriangleIcon;
    }
  };

  const getAlertColor = (severity) => {
    switch (severity) {
      case 'high':
        return 'text-red-600 bg-red-50 border-red-200';
      case 'medium':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'low':
        return 'text-blue-600 bg-blue-50 border-blue-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  if (weatherLoading) {
    return (
      <div className="card">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-3/4"></div>
        </div>
      </div>
    );
  }

  if (weatherError) {
    return (
      <div className="card border-red-200 bg-red-50">
        <div className="flex items-center text-red-600">
          <ExclamationTriangleIcon className="h-5 w-5 mr-2" />
          <span className="text-sm">{t('weather.noData')}</span>
        </div>
      </div>
    );
  }

  const weather = weatherData?.data?.current;
  const WeatherIcon = weather ? getWeatherIcon(weather.weatherCode) : SunIcon;

  return (
    <div className="space-y-4">
      {/* Current Weather */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <CloudIcon className="h-5 w-5 mr-2 text-blue-500" />
            {t('weather.current')}
          </h3>
          <div className="flex items-center text-sm text-gray-500">
            <MapPinIcon className="h-4 w-4 mr-1" />
            <span>Delhi</span>
          </div>
        </div>

        {weather && (
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <WeatherIcon className="h-12 w-12 mx-auto text-blue-500 mb-2" />
              <div className="text-3xl font-bold text-gray-900">
                {Math.round(weather.temperature)}°C
              </div>
              <div className="text-sm text-gray-500">
                {t('weather.feelsLike')} {Math.round(weather.temperature)}°C
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">{t('weather.humidity')}</span>
                <span className="font-medium">{weather.humidity}%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">{t('weather.wind')}</span>
                <span className="font-medium">{weather.windSpeed} m/s</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">{t('weather.precipitation')}</span>
                <span className="font-medium">{weather.precipitation} mm</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Weather Alerts */}
      {alerts.length > 0 && (
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <ExclamationTriangleIcon className="h-5 w-5 mr-2 text-yellow-500" />
            {t('weather.alerts')}
          </h3>
          <div className="space-y-3">
            {alerts.slice(0, 3).map((alert, index) => {
              const AlertIcon = getAlertIcon(alert.type);
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`p-3 rounded-lg border ${getAlertColor(alert.severity)}`}
                >
                  <div className="flex items-start">
                    <AlertIcon className="h-5 w-5 mr-2 mt-0.5 flex-shrink-0" />
                    <div className="flex-1">
                      <div className="font-medium text-sm mb-1">
                        {alert.message}
                      </div>
                      <div className="text-xs opacity-75">
                        {alert.recommendation}
                      </div>
                      <div className="text-xs mt-1 opacity-60">
                        {new Date(alert.date).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
