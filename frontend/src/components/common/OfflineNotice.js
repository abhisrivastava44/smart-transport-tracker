import React, { useState, useEffect } from 'react';
import { Wifi, WifiOff } from 'lucide-react';

const OfflineNotice = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [showNotice, setShowNotice] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setShowNotice(true);
      setTimeout(() => setShowNotice(false), 3000);
    };

    const handleOffline = () => {
      setIsOnline(false);
      setShowNotice(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (!showNotice && isOnline) return null;

  return (
    <div className={`fixed top-16 left-4 right-4 z-40 transition-all duration-300 ${
      showNotice ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'
    }`}>
      <div className={`rounded-lg p-3 shadow-lg flex items-center space-x-2 ${
        isOnline 
          ? 'bg-green-100 text-green-800 border border-green-200' 
          : 'bg-red-100 text-red-800 border border-red-200'
      }`}>
        {isOnline ? (
          <Wifi className="h-4 w-4" />
        ) : (
          <WifiOff className="h-4 w-4" />
        )}
        <span className="text-sm font-medium">
          {isOnline 
            ? 'Back online! Data will sync automatically.' 
            : 'You\'re offline. Some features may be limited.'
          }
        </span>
      </div>
    </div>
  );
};

export default OfflineNotice;