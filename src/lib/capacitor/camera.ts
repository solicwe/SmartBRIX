import { Camera, CameraResultType, CameraSource, Photo } from '@capacitor/camera';
import { isNativePlatform } from './index';

export interface CameraPhoto {
  dataUrl?: string;
  path?: string;
  webPath?: string;
}

/**
 * Take a photo using device camera
 */
export const takePhoto = async (): Promise<CameraPhoto | null> => {
  try {
    const photo = await Camera.getPhoto({
      quality: 90,
      allowEditing: false,
      resultType: CameraResultType.Uri,
      source: CameraSource.Camera,
      saveToGallery: false,
    });

    return {
      dataUrl: photo.dataUrl,
      path: photo.path,
      webPath: photo.webPath,
    };
  } catch (error) {
    console.error('Camera error:', error);
    return null;
  }
};

/**
 * Pick a photo from gallery
 */
export const pickPhoto = async (): Promise<CameraPhoto | null> => {
  try {
    const photo = await Camera.getPhoto({
      quality: 90,
      allowEditing: false,
      resultType: CameraResultType.Uri,
      source: CameraSource.Photos,
    });

    return {
      dataUrl: photo.dataUrl,
      path: photo.path,
      webPath: photo.webPath,
    };
  } catch (error) {
    console.error('Gallery error:', error);
    return null;
  }
};

/**
 * Check camera permissions
 */
export const checkCameraPermissions = async () => {
  try {
    const permissions = await Camera.checkPermissions();
    return permissions;
  } catch (error) {
    console.error('Permission check error:', error);
    return null;
  }
};

/**
 * Request camera permissions
 */
export const requestCameraPermissions = async () => {
  try {
    const permissions = await Camera.requestPermissions();
    return permissions;
  } catch (error) {
    console.error('Permission request error:', error);
    return null;
  }
};
