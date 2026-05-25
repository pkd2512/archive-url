import axios from 'axios';

/**
 * Validate if a string is a valid URL
 */
export function isValidUrl(url: string): boolean {
  try {
    const urlObj = new URL(url);
    return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Check HTTP status of a URL
 */
export async function checkUrlStatus(url: string): Promise<number | undefined> {
  try {
    const response = await axios.get(url, {
      timeout: 5000,
      maxRedirects: 5,
      validateStatus: () => true,
    });
    return response.status;
  } catch {
    return undefined;
  }
}

/**
 * Sleep for a specified number of milliseconds
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Normalize URL by removing trailing slashes and hash/fragments
 */
export function normalizeUrl(url: string): string {
  try {
    const urlObj = new URL(url);
    urlObj.hash = '';
    let normalized = urlObj.toString();
    // Remove trailing slash
    if (normalized.endsWith('/') && urlObj.pathname === '/') {
      normalized = normalized.slice(0, -1);
    }
    return normalized;
  } catch {
    return url;
  }
}

/**
 * Encode ? and # in a URL so it can safely appear in a URL path segment
 * without being interpreted as query string or fragment separators
 */
export function encodeUrlForPath(url: string): string {
  return url.replace(/\?/g, '%3F').replace(/#/g, '%23');
}

/**
 * Append original URL's hash/fragment to an archive URL
 */
export function appendArchiveHash(archiveUrl: string, originalUrl: string): string {
  try {
    const original = new URL(originalUrl);
    if (original.hash) {
      return archiveUrl + original.hash;
    }
  } catch { /* ignore */ }
  return archiveUrl;
}

/**
 * Extract timestamp from Wayback Machine URL
 */
export function extractTimestamp(waybackUrl: string): string | undefined {
  const match = waybackUrl.match(/\/(\d{14})\//);
  return match ? match[1] : undefined;
}

/**
 * Format Wayback timestamp to human-readable date
 */
export function formatTimestamp(timestamp: string): string {
  if (timestamp.length !== 14) return timestamp;

  const year = timestamp.substring(0, 4);
  const month = timestamp.substring(4, 6);
  const day = timestamp.substring(6, 8);
  const hour = timestamp.substring(8, 10);
  const minute = timestamp.substring(10, 12);
  const second = timestamp.substring(12, 14);

  return `${year}-${month}-${day} ${hour}:${minute}:${second}`;
}
