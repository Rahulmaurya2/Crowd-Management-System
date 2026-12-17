import { baseApi } from '@/services/baseApi';
import {
  demographicsResponseSchema,
  dwellResponseSchema,
  entryExitResponseSchema,
  footfallResponseSchema,
  occupancyResponseSchema,
  type AnalyticsRangeRequest,
  type DemographicsResponse,
  type DwellResponse,
  type EntryExitRequest,
  type EntryExitResponse,
  type FootfallResponse,
  type OccupancyResponse,
} from '@/services/schemas';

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
