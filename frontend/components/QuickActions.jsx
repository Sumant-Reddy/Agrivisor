'use client';

import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { 
  CloudIcon, 
  CurrencyDollarIcon, 
  PlusIcon,
  DocumentTextIcon,
  ArrowRightIcon
} from '@heroicons/react/24/outline';

export default function QuickActions() {
  const { t } = useTranslation();

  const actions = [
    {
      id: 'weather',
      title: t('home.quickActions.checkWeather'),
      icon: CloudIcon,
      href: '/weather',
      color: 'bg-blue-500 hover:bg-blue-600',
      description: 'Check current weather and forecast'
    },
    {
      id: 'prices',
      title: t('home.quickActions.viewPrices'),
      icon: CurrencyDollarIcon,
      href: '/market',
      color: 'bg-green-500 hover:bg-green-600',
      description: 'View latest crop prices'
    },
    {
      id: 'crop',
      title: t('home.quickActions.addCrop'),
      icon: PlusIcon,
      href: '/profile',
      color: 'bg-yellow-500 hover:bg-yellow-600',
      description: 'Add your crops to track'
    },
    {
      id: 'schemes',
      title: t('home.quickActions.findSchemes'),
      icon: DocumentTextIcon,
      href: '/schemes',
      color: 'bg-purple-500 hover:bg-purple-600',
      description: 'Find government schemes'
    }
  ];

  return (
    <div className="mb-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        {t('home.quickActions.title')}
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {actions.map((action, index) => (
          <motion.div
            key={action.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="group cursor-pointer"
            onClick={() => window.location.href = action.href}
          >
            <div className="card hover:shadow-lg transition-all duration-200 group-hover:scale-105">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className={`p-3 rounded-lg ${action.color} text-white mr-4 transition-colors duration-200`}>
                    <action.icon className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 group-hover:text-primary-600 transition-colors duration-200">
                      {action.title}
                    </h3>
                    <p className="text-sm text-gray-500">
                      {action.description}
                    </p>
                  </div>
                </div>
                <ArrowRightIcon className="h-5 w-5 text-gray-400 group-hover:text-primary-500 transition-colors duration-200" />
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
