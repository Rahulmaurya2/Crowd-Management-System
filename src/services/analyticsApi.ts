import { getSocket } from '@/features/realtime/socket';
import { formatHourTick } from '@/lib/formatters';
import { baseApi } from '@/services/baseApi';
import {
  demographicsResponseSchema,
  dwellResponseSchema,
  entryExitResponseSchema,
  footfallResponseSchema,
  occupancyResponseSchema,
  socketLiveOccupancySchema,
  type AnalyticsRangeRequest,
  type DemographicsResponse,
  type DwellResponse,
  type EntryExitRequest,
  type EntryExitResponse,
  type FootfallResponse,
  type OccupancyResponse,
  type SocketLiveOccupancyPayload,
} from '@/services/schemas';

const OCCUPANCY_BATCH_INTERVAL_MS = 400;
const ONE_HOUR_MS = 3_600_000;

export const analyticsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getFootfall: builder.query<FootfallResponse, AnalyticsRangeRequest>({
      query: (body) => ({
        url: '/api/analytics/footfall',
        method: 'POST',
        body,
      }),
      transformResponse: (response: unknown) => footfallResponseSchema.parse(response),
      providesTags: (_result, _error, arg) => [{ type: 'Footfall', id: arg.siteId }],
    }),

    getDwell: builder.query<DwellResponse, AnalyticsRangeRequest>({
      query: (body) => ({
        url: '/api/analytics/dwell',
        method: 'POST',
        body,
      }),
      transformResponse: (response: unknown) => dwellResponseSchema.parse(response),
      providesTags: (_result, _error, arg) => [{ type: 'Dwell', id: arg.siteId }],
    }),

    getOccupancy: builder.query<OccupancyResponse, AnalyticsRangeRequest>({
      query: (body) => ({
        url: '/api/analytics/occupancy',
        method: 'POST',
        body,
      }),
      transformResponse: (response: unknown) => occupancyResponseSchema.parse(response),
      providesTags: (_result, _error, arg) => [{ type: 'Occupancy', id: arg.siteId }],
      async onCacheEntryAdded(arg, { updateCachedData, cacheDataLoaded, cacheEntryRemoved }) {
        try {
          await cacheDataLoaded;

          const socket = getSocket();
          let pendingPayload: SocketLiveOccupancyPayload | null = null;
          let flushTimer: ReturnType<typeof setTimeout> | null = null;

          const flush = () => {
            flushTimer = null;
            if (!pendingPayload) return;
            const latest = pendingPayload;
            pendingPayload = null;

            updateCachedData((draft) => {
              // Only merge live updates into windows covering the current timeframe
              if (latest.ts < draft.fromUtc || latest.ts > draft.toUtc + ONE_HOUR_MS) {
                return;
              }
              const hourStartUtc = Math.floor(latest.ts / ONE_HOUR_MS) * ONE_HOUR_MS;
              const existingBucket = draft.buckets.find(
                (b) => latest.ts >= b.utc && latest.ts < b.utc + ONE_HOUR_MS,
              );

              if (existingBucket) {
                existingBucket.avg = latest.siteOccupancy;
              } else {
                const lastBucket = draft.buckets[draft.buckets.length - 1];
                if (!lastBucket || hourStartUtc > lastBucket.utc) {
                  draft.buckets.push({
                    utc: hourStartUtc,
                    local: formatHourTick(hourStartUtc, draft.timezone),
                    avg: latest.siteOccupancy,
                  });
                }
              }
            });
          };

          const handleLiveOccupancy = (rawPayload: unknown) => {
            const parsed = socketLiveOccupancySchema.safeParse(rawPayload);
            if (!parsed.success) return;
            if (parsed.data.siteId !== arg.siteId) return;

            pendingPayload = parsed.data;
            if (!flushTimer) {
              flushTimer = setTimeout(flush, OCCUPANCY_BATCH_INTERVAL_MS);
            }
          };

          socket.on('live_occupancy', handleLiveOccupancy);

          await cacheEntryRemoved;
          socket.off('live_occupancy', handleLiveOccupancy);
          if (flushTimer) {
            clearTimeout(flushTimer);
          }
        } catch {
          // Cache entry removed before initial data loaded; no listener registered
        }
      },
    }),

    getDemographics: builder.query<DemographicsResponse, AnalyticsRangeRequest>({
      query: (body) => ({
        url: '/api/analytics/demographics',
        method: 'POST',
        body,
      }),
      transformResponse: (response: unknown) => demographicsResponseSchema.parse(response),
      providesTags: (_result, _error, arg) => [{ type: 'Demographics', id: arg.siteId }],
    }),

    getEntryExit: builder.query<EntryExitResponse, EntryExitRequest>({
      query: (body) => ({
        url: '/api/analytics/entry-exit',
        method: 'POST',
        body,
      }),
      transformResponse: (response: unknown) => entryExitResponseSchema.parse(response),
      providesTags: (_result, _error, arg) => [
        { type: 'Entries', id: `${arg.siteId}-${arg.pageNumber}-${arg.pageSize}` },
        { type: 'Entries', id: 'LIST' },
      ],
    }),
  }),
});

export const {
  useGetFootfallQuery,
  useGetDwellQuery,
  useGetOccupancyQuery,
  useGetDemographicsQuery,
  useGetEntryExitQuery,
  usePrefetch,
} = analyticsApi;
