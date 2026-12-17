import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import {
  addAlertsBatch,
  setConnectionStatus,
  setLiveOccupancyBatch,
  type AlertItem,
  type LiveOccupancyState,
} from '@/features/realtime/realtimeSlice';
import { connectSocket, disconnectSocket } from '@/features/realtime/socket';
import { socketAlertSchema, socketLiveOccupancySchema } from '@/services/schemas';

const BATCH_FLUSH_MS = 350;

/**
 * Manages the singleton Socket.IO lifecycle while the user is authenticated.
 * Batches high-frequency incoming events to keep Redux dispatches and React renders smooth.
 */
export function useSocketLifecycle(): void {
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const token = useAppSelector((state) => state.auth.token);

  useEffect(() => {
    if (!isAuthenticated || !token) {
      dispatch(setConnectionStatus('offline'));
      disconnectSocket();
      return;
    }

    const socket = connectSocket(token);
    if (socket.connected) {
      dispatch(setConnectionStatus('connected'));
    } else {
      dispatch(setConnectionStatus('reconnecting'));
    }

    let alertQueue: AlertItem[] = [];
    const occupancyMap = new Map<string, LiveOccupancyState>();
    let flushTimer: ReturnType<typeof setTimeout> | null = null;

    const flushBatches = () => {
      flushTimer = null;
      if (alertQueue.length > 0) {
        dispatch(addAlertsBatch(alertQueue));
        alertQueue = [];
      }
      if (occupancyMap.size > 0) {
        dispatch(setLiveOccupancyBatch(Array.from(occupancyMap.values())));
        occupancyMap.clear();
      }
    };

    const scheduleFlush = () => {
      if (!flushTimer) {
        flushTimer = setTimeout(flushBatches, BATCH_FLUSH_MS);
      }
    };

    const onConnect = () => {
      dispatch(setConnectionStatus('connected'));
    };

    const onDisconnect = () => {
      dispatch(setConnectionStatus('offline'));
    };

    const onReconnectAttempt = () => {
      dispatch(setConnectionStatus('reconnecting'));
    };

    const onReconnect = () => {
      dispatch(setConnectionStatus('connected'));
    };

    const onConnectError = () => {
      dispatch(setConnectionStatus('reconnecting'));
    };

    const onAlert = (raw: unknown) => {
      const parsed = socketAlertSchema.safeParse(raw);
      if (!parsed.success) return;
      const payload = parsed.data;
      alertQueue.unshift({
        id: payload.eventId,
        direction: payload.direction,
        personName: payload.personName,
        zoneName: payload.zoneName,
        zoneId: payload.zoneId,
        siteId: payload.siteId,
        siteName: payload.siteName,
        severity: payload.severity,
        timestampUtc: payload.ts,
        read: false,
      });
      scheduleFlush();
    };

    const onLiveOccupancy = (raw: unknown) => {
      const parsed = socketLiveOccupancySchema.safeParse(raw);
      if (!parsed.success) return;
      const payload = parsed.data;
      occupancyMap.set(payload.siteId, {
        siteId: payload.siteId,
        count: payload.siteOccupancy,
        updatedAtUtc: payload.ts,
      });
      scheduleFlush();
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('connect_error', onConnectError);
    socket.io.on('reconnect_attempt', onReconnectAttempt);
    socket.io.on('reconnect', onReconnect);
    socket.on('alert', onAlert);
    socket.on('live_occupancy', onLiveOccupancy);

    return () => {
      if (flushTimer) {
        clearTimeout(flushTimer);
      }
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('connect_error', onConnectError);
      socket.io.off('reconnect_attempt', onReconnectAttempt);
      socket.io.off('reconnect', onReconnect);
      socket.off('alert', onAlert);
      socket.off('live_occupancy', onLiveOccupancy);
    };
  }, [isAuthenticated, token, dispatch]);
}
