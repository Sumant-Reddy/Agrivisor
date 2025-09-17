'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { WifiIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';

export default function OfflineIndicator({ isOnline }) {
  return (
    <AnimatePresence>
      {!isOnline && (
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -50 }}
          className="fixed top-0 left-0 right-0 bg-red-600 text-white text-center py-2 text-sm z-50 flex items-center justify-center"
        >
          <ExclamationTriangleIcon className="h-4 w-4 mr-2" />
          <span>You're offline. Some features may not work properly.</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
