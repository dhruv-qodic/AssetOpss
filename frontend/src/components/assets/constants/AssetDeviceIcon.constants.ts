/**
 * @description: Constants and keywords for AssetDeviceIcon component
 */

/**
 * Keywords for detecting peripheral devices from asset names
 */
export const ASSET_DEVICE_KEYWORDS = {
  AIRPODS: 'airpods',
  HEADPHONE: 'headphone',
  KEYBOARD: 'keyboard',
  MOUSE: 'mouse',
} as const;

/**
 * Category names for selecting device icons
 */
export const ASSET_DEVICE_CATEGORIES = {
  AUDIO: 'Audio',
  LAPTOP: 'Laptop',
  MOBILE: 'Mobile',
  MONITOR: 'Monitor',
  TABLET: 'Tablet',
  DESKTOP: 'Desktop',
  NETWORKING: 'Networking',
  ACCESSORIES: 'Accessories',
} as const;
