import { baseApi } from '@/services/baseApi';
import { sitesResponseSchema, type Site } from '@/services/schemas';

export const sitesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSites: builder.query<Site[], void>({
      query: () => ({
        url: '/api/sites',
        method: 'GET',
      }),
      transformResponse: (response: unknown) => sitesResponseSchema.parse(response),
      providesTags: ['Sites'],
      keepUnusedDataFor: 300,
    }),
  }),
});

export const { useGetSitesQuery } = sitesApi;
