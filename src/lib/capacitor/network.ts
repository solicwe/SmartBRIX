import { Network, ConnectionStatus, ConnectionType } from '@capacitor/network';

/**
 * Get current network status
 */
export const getNetworkStatus = async (): Promise<ConnectionStatus | null> => {
  try {
    const status = await Network.getStatus();
    return status;
  } catch (error) {
    console.error('Network status error:', error);
    return null;
  }
};

/**
 * Check if device is online
 */
export const isOnline = async (): Promise<boolean> => {
  try {
    const status = await Network.getStatus();
    return status.connected;
  } catch (error) {
    console.error('Network check error:', error);
    return true; // Assume online on error
  }
};

/**
 * Add network status change listener
 */
export const addNetworkListener = (callback: (status: ConnectionStatus) => void) => {
  return Network.addListener('networkStatusChange', callback);
};

/**
 * Get connection type string
 */
export const getConnectionTypeLabel = (type: ConnectionType): string => {
  switch (type) {
    case 'wifi':
      return 'WiFi';
    case 'cellular':
      return 'Cellular';
    case 'none':
      return 'No Connection';
    default:
      return 'Unknown';
  }
};
