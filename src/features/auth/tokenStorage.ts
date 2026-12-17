import { jwtPayloadSchema, type AuthUser } from '@/services/schemas';

const TOKEN_STORAGE_KEY = 'kloudspot_cms_token';

/**
 * Decodes JWT payload claims safely without exposing or logging raw token strings.
 * Note: Signature verification is performed server-side; client decoding only reads UI claims & expiry.
 */
export function decodeJwtUser(token: string): AuthUser | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3 || !parts[1]) {
      return null;
    }
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const decodedJson = atob(padded);
    const parsed = jwtPayloadSchema.safeParse(JSON.parse(decodedJson));
    if (!parsed.success) {
      return null;
    }
    return parsed.data;
  } catch {
    return null;
  }
}

export function isTokenExpired(user: AuthUser | null): boolean {
  if (!user?.exp) {
    return false;
  }
  // Subtract a 10s clock-skew buffer
  return user.exp * 1000 <= Date.now() + 10_000;
}

export function saveSessionToken(token: string): void {
  try {
    sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
  } catch {
    // Ignore storage quota/privacy mode errors; in-memory state remains active
  }
}

export function loadSessionToken(): string | null {
  try {
    const token = sessionStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) {
      return null;
    }
    const user = decodeJwtUser(token);
    if (isTokenExpired(user)) {
      sessionStorage.removeItem(TOKEN_STORAGE_KEY);
      return null;
    }
    return token;
  } catch {
    return null;
  }
}

export function clearSessionToken(): void {
  try {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
