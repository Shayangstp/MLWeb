const TOKEN_COOKIE = 'mlweb_token';
const USERNAME_COOKIE = 'mlweb_username';

/** Persist short-lived auth/session values in browser cookies. */
function setCookie(name: string, value: string, days = 7) {
  const expires = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toUTCString();
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Lax`;
}

/** Read one cookie value by name. */
function getCookie(name: string): string | null {
  const match = document.cookie
    .split('; ')
    .find((row) => row.startsWith(`${name}=`));

  if (!match) {
    return null;
  }

  return decodeURIComponent(match.split('=')[1] ?? '');
}

/** Expire one cookie immediately. */
function clearCookie(name: string) {
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; SameSite=Lax`;
}

/** Save auth token + display username after login/register. */
export function setAuthCookies(token: string, username: string) {
  setCookie(TOKEN_COOKIE, token);
  setCookie(USERNAME_COOKIE, username);
}

/** Read JWT token for Authorization header attachment. */
export function getAuthToken() {
  return getCookie(TOKEN_COOKIE);
}

/** Read username for header/profile display in UI shell. */
export function getAuthUsername() {
  return getCookie(USERNAME_COOKIE);
}

/** Clear local auth session on logout. */
export function clearAuthCookies() {
  clearCookie(TOKEN_COOKIE);
  clearCookie(USERNAME_COOKIE);
}
