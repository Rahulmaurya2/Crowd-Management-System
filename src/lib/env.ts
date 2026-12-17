const apiBaseUrl = (
  import.meta.env.VITE_API_BASE_URL || 'https://hiring-dev.internal.kloudspot.com'
).replace(/\/+$/, '');

const socketUrl = (import.meta.env.VITE_SOCKET_URL || apiBaseUrl).replace(/\/+$/, '');

export const env = {
  apiBaseUrl,
  socketUrl,
} as const;
