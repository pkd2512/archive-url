import { archiveUrl, checkArchived, getLatestArchive } from '../src/archive';
import { appendArchiveHash, checkUrlStatus, encodeUrlForPath, isValidUrl, normalizeUrl } from '../src/utils';

describe('archive-url library', () => {
  describe('URL validation', () => {
    it('should validate correct URLs', () => {
      expect(isValidUrl('https://example.com')).toBe(true);
      expect(isValidUrl('http://example.com')).toBe(true);
      expect(isValidUrl('https://example.com/path')).toBe(true);
    });

    it('should reject invalid URLs', () => {
      expect(isValidUrl('not a url')).toBe(false);
      expect(isValidUrl('ftp://example.com')).toBe(false);
      expect(isValidUrl('')).toBe(false);
    });
  });

  describe('URL normalization', () => {
    it('should normalize URLs correctly', () => {
      expect(normalizeUrl('https://example.com#fragment')).toBe(
        'https://example.com'
      );
      expect(normalizeUrl('https://example.com/')).toBe('https://example.com');
      expect(normalizeUrl('https://example.com/path#fragment')).toBe(
        'https://example.com/path'
      );
      expect(
        normalizeUrl(
          'https://example.com/page/#:~:text=World%20Bank'
        )
      ).toBe('https://example.com/page/');
    });
  });

  describe('Archive hash appending', () => {
    it('should append original URL hash to archive URL', () => {
      const archiveUrl = 'http://web.archive.org/web/20250101/https://example.com/page';
      const originalUrl = 'https://example.com/page#:~:text=hello%20world';
      expect(appendArchiveHash(archiveUrl, originalUrl)).toBe(
        'http://web.archive.org/web/20250101/https://example.com/page#:~:text=hello%20world'
      );
    });

    it('should return archive URL unchanged when original has no hash', () => {
      const archiveUrl = 'http://web.archive.org/web/20250101/https://example.com/page';
      const originalUrl = 'https://example.com/page';
      expect(appendArchiveHash(archiveUrl, originalUrl)).toBe(archiveUrl);
    });
  });

  describe('URL path encoding', () => {
    it('should encode ? as %3F', () => {
      expect(
        encodeUrlForPath('https://example.com/page?query=value&foo=bar')
      ).toBe('https://example.com/page%3Fquery=value&foo=bar');
    });

    it('should encode # as %23', () => {
      expect(
        encodeUrlForPath('https://example.com/page#:~:text=hello')
      ).toBe('https://example.com/page%23:~:text=hello');
    });

    it('should encode both ? and #', () => {
      expect(
        encodeUrlForPath('https://example.com/p?q=1#:~:text=t')
      ).toBe('https://example.com/p%3Fq=1%23:~:text=t');
    });

    it('should leave URLs without ? or # unchanged', () => {
      expect(encodeUrlForPath('https://example.com/page')).toBe(
        'https://example.com/page'
      );
    });
  });

  describe('URL status checking', () => {
    it('should return 200 for known working URLs', async () => {
      const status = await checkUrlStatus('https://example.com');
      expect(status).toBe(200);
    }, 10000);

    it('should return status code for any response', async () => {
      const status = await checkUrlStatus('https://example.com/nonexistent');
      // example.com returns 200 for all paths, but we just verify it
      // returns a number for reachable URLs
      expect(typeof status).toBe('number');
    }, 10000);

    it('should return undefined for unreachable URLs', async () => {
      const status = await checkUrlStatus('https://invalid.example.test');
      expect(status).toBeUndefined();
    }, 10000);
  });

  describe('Archive functionality', () => {
    it('should reject invalid URLs', async () => {
      const result = await archiveUrl('invalid-url');
      expect(result.success).toBe(false);
      expect(result.error).toBe('Invalid URL format');
    });

    // Note: The following tests require network access and may be slow
    // Consider mocking the axios calls for unit tests

    it('should check for existing archives', async () => {
      // This is a known archived page
      const result = await checkArchived('https://example.com');

      if (result) {
        expect(result.success).toBe(true);
        expect(result.archiveUrl).toContain('web.archive.org');
        expect(result.isNewSnapshot).toBe(false);
      }
    }, 15000);

    it('should get latest archive', async () => {
      const archiveUrl = await getLatestArchive('https://example.com');

      if (archiveUrl) {
        expect(archiveUrl).toContain('web.archive.org');
      }
    }, 15000);

    it('should record both original and archive URL status fields', async () => {
      const result = await archiveUrl('https://example.com');
      expect(result.originalUrlStatus).toBe(200);
      if (result.success && result.archiveUrl) {
        expect(result.archiveUrlStatus).toBeDefined();
      }
    }, 30000);

    it('should preserve query parameters in the archive URL', async () => {
      const url = 'https://example.com/search?q=test';
      expect(encodeUrlForPath(url)).toBe('https://example.com/search%3Fq=test');
      const result = await archiveUrl(url, { timeout: 8000, retries: 1, retryDelay: 1000 });
      expect(result.originalUrl).toBe(url);
      expect(result.originalUrl).toContain('?q=test');
      if (result.success && result.archiveUrl) {
        expect(result.archiveUrl).toContain('?q=test');
      }
    }, 30000);
  });
});
