import { afterEach, describe, expect, it } from 'vitest';
import { clearAuthCookies, getAuthToken, getAuthUsername, setAuthCookies } from './cookies';

// jsdom supports document.cookie so we can test real behaviour
const clearAllCookies = () => {
  document.cookie.split(';').forEach((cookie) => {
    const name = cookie.split('=')[0].trim();
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
  });
};

describe('cookies', () => {
  afterEach(() => {
    clearAllCookies();
  });

  describe('setAuthCookies', () => {
    it('persists the token so getAuthToken returns it', () => {
      setAuthCookies('my-token', 'alice');

      expect(getAuthToken()).toBe('my-token');
    });

    it('persists the username so getAuthUsername returns it', () => {
      setAuthCookies('my-token', 'alice');

      expect(getAuthUsername()).toBe('alice');
    });

    it('encodes special characters in the username', () => {
      setAuthCookies('token', 'alice@example');

      expect(getAuthUsername()).toBe('alice@example');
    });
  });

  describe('getAuthToken', () => {
    it('returns null when the token cookie has not been set', () => {
      expect(getAuthToken()).toBeNull();
    });

    it('returns the correct token after setAuthCookies', () => {
      setAuthCookies('abc123', 'bob');

      expect(getAuthToken()).toBe('abc123');
    });
  });

  describe('getAuthUsername', () => {
    it('returns null when the username cookie has not been set', () => {
      expect(getAuthUsername()).toBeNull();
    });

    it('returns the correct username after setAuthCookies', () => {
      setAuthCookies('tok', 'carol');

      expect(getAuthUsername()).toBe('carol');
    });
  });

  describe('clearAuthCookies', () => {
    it('makes getAuthToken return null after clearing', () => {
      setAuthCookies('tok', 'dave');
      clearAuthCookies();

      expect(getAuthToken()).toBeNull();
    });

    it('makes getAuthUsername return null after clearing', () => {
      setAuthCookies('tok', 'dave');
      clearAuthCookies();

      expect(getAuthUsername()).toBeNull();
    });
  });
});
