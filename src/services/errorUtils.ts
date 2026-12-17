import type { SerializedError } from '@reduxjs/toolkit';
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';
import { ZodError } from 'zod';

function isFetchBaseQueryError(error: unknown): error is FetchBaseQueryError {
  return typeof error === 'object' && error !== null && 'status' in error;
}

function isSerializedError(error: unknown): error is SerializedError {
  return (
    typeof error === 'object' &&
    error !== null &&
    ('message' in error || 'code' in error || 'name' in error)
  );
}

function extractSafeServerMessage(data: unknown): string | null {
  if (typeof data !== 'object' || data === null) {
    return null;
  }
  const record = data as Record<string, unknown>;
  const candidate = record.errorMessage ?? record.message ?? record.error;
  if (typeof candidate === 'string' && candidate.trim().length > 0 && candidate.length <= 200) {
    // Guard against accidentally surfacing bearer tokens or stack traces
    if (/bearer\s+|eyJ[a-zA-Z0-9_-]+\./i.test(candidate)) {
      return null;
    }
    return candidate.trim();
  }
  return null;
}

/**
 * Normalizes RTK Query / Zod / network errors into safe, user-facing messages.
 */
export function normalizeApiError(
  error: unknown,
  fallback = 'Something went wrong. Please try again.',
): string {
  if (error instanceof ZodError) {
    return 'Received an unexpected response format from the server.';
  }

  if (isFetchBaseQueryError(error)) {
    if (error.status === 'FETCH_ERROR') {
      return 'Unable to reach the server. Please check your network connection.';
    }
    if (error.status === 'TIMEOUT_ERROR') {
      return 'The request timed out. Please try again.';
    }
    if (error.status === 'PARSING_ERROR') {
      return 'Unable to process the server response.';
    }
    if (error.status === 401) {
      return extractSafeServerMessage(error.data) ?? 'Invalid credentials or expired session.';
    }
    if (error.status === 403) {
      return (
        extractSafeServerMessage(error.data) ??
        'You do not have permission to access this resource.'
      );
    }
    if (error.status === 404) {
      return extractSafeServerMessage(error.data) ?? 'Requested resource was not found.';
    }
    if (typeof error.status === 'number' && error.status >= 500) {
      return 'The server encountered an error. Please retry in a moment.';
    }
    return extractSafeServerMessage(error.data) ?? fallback;
  }

  if (isSerializedError(error)) {
    if (error.name === 'ZodError') {
      return 'Received an unexpected response format from the server.';
    }
    return error.message && !/bearer\s+|eyJ/i.test(error.message) ? error.message : fallback;
  }

  if (error instanceof Error) {
    return !/bearer\s+|eyJ/i.test(error.message) ? error.message : fallback;
  }

  return fallback;
}
