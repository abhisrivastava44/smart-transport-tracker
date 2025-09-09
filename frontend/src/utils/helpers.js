import { format, isToday, isTomorrow, formatDistanceToNow } from 'date-fns';

export const formatTime = (date) => {
  if (!date) return '';
  return format(new Date(date), 'h:mm a');
};

export const formatDate = (date) => {
  if (!date) return '';
  const dateObj = new Date(date);
  
  if (isToday(dateObj)) return 'Today';
  if (isTomorrow(dateObj)) return 'Tomorrow';
  
  return format(dateObj, 'MMM d');
};

export const formatETA = (eta) => {
  if (!eta) return 'N/A';
  
  const etaDate = new Date(eta);
  const now = new Date();
  
  if (etaDate <= now) return 'Arriving';
  
  return formatDistanceToNow(etaDate, { addSuffix: true });
};

export const calculateDistance = (lat1, lng1, lat2, lng2) => {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

const toRad = (degrees) => degrees * (Math.PI / 180);

export const getBusStatusColor = (status) => {
  switch (status) {
    case 'running':
      return 'text-green-600';
    case 'stopped':
      return 'text-yellow-600';
    case 'maintenance':
      return 'text-orange-600';
    case 'breakdown':
      return 'text-red-600';
    default:
      return 'text-gray-600';
  }
};

export const getBusStatusText = (status) => {
  switch (status) {
    case 'running':
      return 'Running';
    case 'stopped':
      return 'At Stop';
    case 'maintenance':
      return 'Maintenance';
    case 'breakdown':
      return 'Breakdown';
    default:
      return 'Unknown';
  }
};

// Offline functionality helpers
export const saveToLocalStorage = (key, data) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.warn('Failed to save to localStorage:', error);
  }
};

export const getFromLocalStorage = (key) => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : null;
  } catch (error) {
    console.warn('Failed to read from localStorage:', error);
    return null;
  }
};

export const isOnline = () => navigator.onLine;

export const waitForOnline = () => {
  return new Promise((resolve) => {
    if (isOnline()) {
      resolve();
    } else {
      const handleOnline = () => {
        window.removeEventListener('online', handleOnline);
        resolve();
      };
      window.addEventListener('online', handleOnline);
    }
  });
};