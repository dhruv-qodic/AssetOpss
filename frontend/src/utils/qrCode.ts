import type { Asset } from '@/types/asset';

/**
 * @description: Generate the reference URL for an asset
 * @param {Pick<Asset, 'id' | 'assetId'>} asset - Asset object containing id or assetId
 * @param {string} [baseUrl] - Optional custom base URL
 * @param {boolean} [scan] - Whether to append scan query parameter
 * @returns {string} Formatted asset reference URL
 */
export function getAssetReferenceUrl(
  asset: Pick<Asset, 'id' | 'assetId'>,
  baseUrl?: string,
  scan?: boolean,
): string {
  let origin = baseUrl;
  if (!origin) {
    if (typeof window !== 'undefined' && Boolean(window.location.origin)) {
      origin = window.location.origin;
    } else {
      origin = 'https://assetops.local';
    }
  }
  // Trim trailing slash from origin if present
  const cleanOrigin = origin.replace(/\/+$/, '');
  const idToUse = asset.assetId || asset.id;
  const basePath = `${cleanOrigin}/assets/${encodeURIComponent(idToUse)}`;
  return scan ? `${basePath}?scan=true` : basePath;
}

/**
 * @description: Generate the QR payload string as a URL or structured JSON format
 * @param {Pick<Asset, 'id' | 'assetId' | 'name' | 'serialNumber' | 'category' | 'model'>} asset - Asset details
 * @param {'url' | 'json'} [format='url'] - Output format
 * @param {string} [baseUrl] - Optional custom base URL
 * @param {boolean} [scan] - Whether to append scan query parameter
 * @returns {string} Formatted QR payload string
 */
export function generateAssetQrPayload(
  asset: Pick<Asset, 'id' | 'assetId' | 'name' | 'serialNumber' | 'category' | 'model'>,
  format: 'url' | 'json' = 'url',
  baseUrl?: string,
  scan?: boolean,
): string {
  if (format === 'json') {
    return JSON.stringify({
      id: asset.id,
      assetId: asset.assetId,
      name: asset.name,
      model: asset.model || undefined,
      category: asset.category,
      serialNumber: asset.serialNumber,
      url: getAssetReferenceUrl(asset, baseUrl, scan),
    });
  }

  return getAssetReferenceUrl(asset, baseUrl, scan);
}

/**
 * @description: Copy a text string to the user's clipboard with fallback support
 * @param {string} text - Text to copy
 * @returns {Promise<boolean>} True if copy was successful, false otherwise
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  if (!text) return false;

  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fall back to legacy document.execCommand if clipboard API fails
  }

  try {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.opacity = '0';
    textArea.style.left = '-9999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    // eslint-disable-next-line @typescript-eslint/no-deprecated
    const successful = document.execCommand('copy');
    document.body.removeChild(textArea);
    return successful;
  } catch {
    return false;
  }
}

/**
 * @description: Download a canvas element as a PNG image file
 * @param {HTMLCanvasElement | null} canvas - Canvas element to export
 * @param {string} [fileName='asset-qr-code'] - File name for the download
 * @returns {boolean} True if download succeeded, false otherwise
 */
export function downloadCanvasAsPng(
  canvas: HTMLCanvasElement | null,
  fileName: string = 'asset-qr-code',
): boolean {
  if (!canvas) return false;

  try {
    const dataUrl = canvas.toDataURL('image/png');
    const safeName = fileName.endsWith('.png') ? fileName : `${fileName}.png`;

    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = safeName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return true;
  } catch (err) {
    console.error('Failed to download QR code canvas:', err);
    return false;
  }
}
