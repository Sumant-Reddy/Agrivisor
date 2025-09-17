'use client';

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from 'react-query';
import { motion } from 'framer-motion';
import { 
  CurrencyDollarIcon, 
  TrendingUpIcon, 
  TrendingDownIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  MapPinIcon,
  CalendarIcon
} from '@heroicons/react/24/outline';
import { api } from '../lib/api';

export default function MarketWidget() {
  const { t } = useTranslation();
  const [selectedCommodity, setSelectedCommodity] = useState('Rice');

  // Fetch market prices
  const { data: marketData, isLoading, error } = useQuery(
    ['market', 'prices', selectedCommodity],
    () => api.get(`/api/market/prices?commodity=${selectedCommodity}&limit=5`),
    {
      staleTime: 30 * 60 * 1000, // 30 minutes
    }
  );

  const prices = marketData?.data?.prices || [];

  const getTrendIcon = (price, average) => {
    if (price > average) {
      return <TrendingUpIcon className="h-4 w-4 text-green-500" />;
    } else if (price < average) {
      return <TrendingDownIcon className="h-4 w-4 text-red-500" />;
    }
    return null;
  };

  const getTrendColor = (price, average) => {
    if (price > average) {
      return 'text-green-600';
    } else if (price < average) {
      return 'text-red-600';
    }
    return 'text-gray-600';
  };

  const calculateAveragePrice = (prices) => {
    if (prices.length === 0) return 0;
    const total = prices.reduce((sum, price) => sum + (price.price?.modal || price.price || 0), 0);
    return total / prices.length;
  };

  const averagePrice = calculateAveragePrice(prices);

  if (isLoading) {
    return (
      <div className="card">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card border-red-200 bg-red-50">
        <div className="flex items-center text-red-600">
          <CurrencyDollarIcon className="h-5 w-5 mr-2" />
          <span className="text-sm">{t('market.noData')}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
          <CurrencyDollarIcon className="h-5 w-5 mr-2 text-green-500" />
          {t('market.title')}
        </h3>
        <select
          value={selectedCommodity}
          onChange={(e) => setSelectedCommodity(e.target.value)}
          className="text-sm border border-gray-300 rounded-md px-2 py-1 focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          <option value="Rice">Rice</option>
          <option value="Wheat">Wheat</option>
          <option value="Maize">Maize</option>
          <option value="Cotton">Cotton</option>
          <option value="Sugarcane">Sugarcane</option>
        </select>
      </div>

      {prices.length > 0 ? (
        <div className="space-y-3">
          {prices.map((price, index) => (
            <motion.div
              key={price.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="border border-gray-200 rounded-lg p-3 hover:shadow-sm transition-shadow"
            >
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h4 className="font-medium text-gray-900">
                    {price.commodity} {price.variety && `(${price.variety})`}
                  </h4>
                  <div className="flex items-center text-sm text-gray-500">
                    <MapPinIcon className="h-4 w-4 mr-1" />
                    <span>{price.location?.market || price.location || 'Unknown'}, {price.location?.district || 'Unknown'}</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className={`text-lg font-semibold ${getTrendColor(price.price?.modal || price.price, averagePrice)}`}>
                    ₹{(price.price?.modal || price.price || 0).toLocaleString()}
                  </div>
                  <div className="text-xs text-gray-500">
                    per {price.unit || 'quintal'}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center space-x-4">
                  <span className="text-gray-600">
                    Min: ₹{(price.price?.min || price.price || 0).toLocaleString()}
                  </span>
                  <span className="text-gray-600">
                    Max: ₹{(price.price?.max || price.price || 0).toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center">
                  {getTrendIcon(price.price?.modal || price.price, averagePrice)}
                  <span className="text-xs text-gray-500 ml-1">
                    {new Date(price.date || new Date()).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
          
          {/* Market Summary */}
          <div className="mt-4 p-3 bg-gray-50 rounded-lg">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-sm text-gray-600">{t('market.averagePrice')}</div>
                <div className="font-semibold text-gray-900">
                  ₹{Math.round(averagePrice).toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-600">{t('market.highestPrice')}</div>
                <div className="font-semibold text-green-600">
                  ₹{Math.max(...prices.map(p => p.price?.max || p.price || 0)).toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-600">{t('market.lowestPrice')}</div>
                <div className="font-semibold text-red-600">
                  ₹{Math.min(...prices.map(p => p.price?.min || p.price || 0)).toLocaleString()}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-8 text-gray-500">
          <CurrencyDollarIcon className="h-12 w-12 mx-auto mb-4 text-gray-300" />
          <p className="text-sm">{t('market.noData')}</p>
        </div>
      )}
    </div>
  );
}
