import { Device, DeviceInfo, BatteryInfo } from '@capacitor/device';

/**
 * Get device information
 */
export const getDeviceInfo = async (): Promise<DeviceInfo | null> => {
  try {
    const info = await Device.getInfo();
    return info;
  } catch (error) {
    console.error('Device info error:', error);
    return null;
  }
};

/**
 * Get device ID (unique identifier)
 */
export const getDeviceId = async (): Promise<string | null> => {
  try {
    const id = await Device.getId();
    return id.identifier;
  } catch (error) {
    console.error('Device ID error:', error);
    return null;
  }
};

/**
 * Get battery info
 */
export const getBatteryInfo = async (): Promise<BatteryInfo | null> => {
  try {
    const battery = await Device.getBatteryInfo();
    return battery;
  } catch (error) {
    console.error('Battery info error:', error);
    return null;
  }
};

/**
 * Get language code
 */
export const getLanguageCode = async (): Promise<string | null> => {
  try {
    const result = await Device.getLanguageCode();
    return result.value;
  } catch (error) {
    console.error('Language code error:', error);
    return null;
  }
};
