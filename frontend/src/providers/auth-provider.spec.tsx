import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { AuthProvider, useAuth } from './auth-provider';

const clearAllCookies = () => {
  document.cookie.split(';').forEach((cookie) => {
    const name = cookie.split('=')[0].trim();
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
  });
};

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <AuthProvider>{children}</AuthProvider>
);

describe('AuthProvider / useAuth', () => {
  afterEach(() => {
    clearAllCookies();
  });

  it('starts with isAuthenticated false when no cookies are present', () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.token).toBeNull();
    expect(result.current.username).toBeNull();
  });

  it('setSession makes isAuthenticated true and exposes token and username', () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    act(() => {
      result.current.setSession('jwt.token', 'alice');
    });

    expect(result.current.isAuthenticated).toBe(true);
    expect(result.current.token).toBe('jwt.token');
    expect(result.current.username).toBe('alice');
  });

  it('logout sets isAuthenticated back to false and clears token and username', () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    act(() => {
      result.current.setSession('jwt.token', 'alice');
    });

    act(() => {
      result.current.logout();
    });

    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.token).toBeNull();
    expect(result.current.username).toBeNull();
  });

  it('throws an error when useAuth is called outside of AuthProvider', () => {
    // Suppress React's error output during this test
    const consoleError = console.error;
    console.error = () => {};

    expect(() => renderHook(() => useAuth())).toThrow('useAuth must be used within AuthProvider');

    console.error = consoleError;
  });
});
