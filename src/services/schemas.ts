import { z } from 'zod';

export const loginRequestSchema = z.object({
  email: z.string().min(1),
  password: z.string().min(1),
});
export type LoginRequest = z.infer<typeof loginRequestSchema>;

export const loginResponseSchema = z.object({
  token: z.string().min(1),
});
export type LoginResponse = z.infer<typeof loginResponseSchema>;

export const jwtPayloadSchema = z.object({
  sub: z.string().optional(),
  email: z.string().optional(),
  name: z.string().optional(),
  role: z.string().optional(),
  iat: z.number().optional(),
  exp: z.number().optional(),
});
export type AuthUser = z.infer<typeof jwtPayloadSchema>;

export const securityLevelSchema = z.enum(['high', 'medium', 'low']);
export type SecurityLevel = z.infer<typeof securityLevelSchema>;

export const siteZoneSchema = z.object({
  zoneId: z.string(),
  name: z.string(),
  securityLevel: securityLevelSchema,
});
export type SiteZone = z.infer<typeof siteZoneSchema>;

export const siteSchema = z.object({
  siteId: z.string(),
  name: z.string(),
  timezone: z.string(),
  country: z.string(),
  city: z.string(),
  zones: z.array(siteZoneSchema),
});
export type Site = z.infer<typeof siteSchema>;

export const sitesResponseSchema = z.array(siteSchema);

export interface AnalyticsRangeRequest {
  siteId: string;
  fromUtc: number;
  toUtc: number;
}

export const footfallResponseSchema = z.object({
  siteId: z.string(),
  fromUtc: z.number(),
  toUtc: z.number(),
  footfall: z.number(),
});
export type FootfallResponse = z.infer<typeof footfallResponseSchema>;

export const dwellResponseSchema = z.object({
  siteId: z.string(),
  fromUtc: z.number(),
  toUtc: z.number(),
  avgDwellMinutes: z.number(),
  dwellRecords: z.number(),
});
export type DwellResponse = z.infer<typeof dwellResponseSchema>;

export const occupancyBucketSchema = z.object({
  utc: z.number(),
  local: z.string(),
  avg: z.number(),
});
export type OccupancyBucket = z.infer<typeof occupancyBucketSchema>;

export const occupancyResponseSchema = z.object({
  siteId: z.string(),
  fromUtc: z.number(),
  toUtc: z.number(),
  timezone: z.string(),
  buckets: z.array(occupancyBucketSchema),
});
export type OccupancyResponse = z.infer<typeof occupancyResponseSchema>;

export const demographicsBucketSchema = z.object({
  utc: z.number(),
  local: z.string(),
  male: z.number(),
  female: z.number(),
});
export type DemographicsBucket = z.infer<typeof demographicsBucketSchema>;

export const demographicsResponseSchema = z.object({
  siteId: z.string(),
  fromUtc: z.number(),
  toUtc: z.number(),
  timezone: z.string(),
  buckets: z.array(demographicsBucketSchema),
});
export type DemographicsResponse = z.infer<typeof demographicsResponseSchema>;

export interface EntryExitRequest extends AnalyticsRangeRequest {
  pageNumber: number;
  pageSize: number;
}

export const entryExitRecordSchema = z.object({
  personId: z.string(),
  personName: z.string(),
  gender: z.string().optional().default('unknown'),
  zoneId: z.string(),
  zoneName: z.string(),
  severity: securityLevelSchema,
  entryUtc: z.number(),
  entryLocal: z.string(),
  exitUtc: z.number().nullable(),
  exitLocal: z.string().nullable(),
  dwellMinutes: z.number().nullable(),
});
export type EntryExitRecord = z.infer<typeof entryExitRecordSchema>;

export const entryExitResponseSchema = z.object({
  siteId: z.string(),
  fromUtc: z.number().optional(),
  toUtc: z.number().optional(),
  totalRecords: z.number(),
  totalPages: z.number(),
  pageNumber: z.number(),
  pageSize: z.number(),
  records: z.array(entryExitRecordSchema),
});
export type EntryExitResponse = z.infer<typeof entryExitResponseSchema>;

export const socketAlertSchema = z.object({
  ts: z.number(),
  eventId: z.string(),
  direction: z.string(),
  personName: z.string().optional(),
  severity: securityLevelSchema,
  zoneName: z.string(),
  zoneId: z.string().optional(),
  siteName: z.string().optional(),
  siteId: z.string().optional(),
});
export type SocketAlertPayload = z.infer<typeof socketAlertSchema>;

export const socketLiveOccupancySchema = z.object({
  ts: z.number(),
  siteId: z.string(),
  siteOccupancy: z.number(),
  zoneId: z.string().optional(),
  zoneOccupancy: z.number().optional(),
  genderCount: z
    .object({
      male: z.number(),
      female: z.number(),
    })
    .optional(),
});
export type SocketLiveOccupancyPayload = z.infer<typeof socketLiveOccupancySchema>;

