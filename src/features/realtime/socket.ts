import { io, type Socket } from 'socket.io-client';
import { env } from '@/lib/env';

let socketInstance: Socket | null = null;

/**
 * Returns the singleton Socket.IO client configured with autoConnect: false.
 */
export function getSocket(): Socket {
  if (!socketInstance) {
    socketInstance = io(env.socketUrl, {
      autoConnect: false,
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 10_000,
    });
  }
  return socketInstance;
}

export function connectSocket(token: string): Socket {
  const socket = getSocket();
  socket.auth = { token };
  if (!socket.connected) {
    socket.connect();
  }
  return socket;
}

export function disconnectSocket(): void {
  if (!socketInstance) {
    return;
  }
  socketInstance.removeAllListeners();
  socketInstance.disconnect();
  socketInstance = null;
}
