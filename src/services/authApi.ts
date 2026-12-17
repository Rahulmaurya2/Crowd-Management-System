import { baseApi } from '@/services/baseApi';
import { loginResponseSchema, type LoginRequest, type LoginResponse } from '@/services/schemas';

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<LoginResponse, LoginRequest>({
      query: (credentials) => ({
        url: '/api/auth/login',
        method: 'POST',
        body: credentials,
      }),
      transformResponse: (response: unknown) => loginResponseSchema.parse(response),
    }),
  }),
});

export const { useLoginMutation } = authApi;
