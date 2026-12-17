import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '@/app/store';
import { formatDwellCard, formatHourTick } from '@/lib/formatters';
import type {
  DemographicsResponse,
  OccupancyResponse,
  Site,
} from '@/services/schemas';

export type ComparisonDirection = 'up' | 'down' | 'flat';

export interface ComparisonIndicator {
  direction: ComparisonDirection;
  percent: number;
  label: string;
}

export interface OccupancyChartPoint {
  utc: number;
  label: string;
  avg: number;
}

export interface DemographicsChartPoint {
  utc: number;
  label: string;
  male: number;
  female: number;
}

export interface DemographicsPieSlice {
  name: 'Males' | 'Females';
  value: number;
  percentage: number;
  color: string;
}

export interface DemographicsSummary {
  total: number;
  malePct: number;
  femalePct: number;
  pieData: DemographicsPieSlice[];
  series: DemographicsChartPoint[];
}

export const selectSelectedSiteId = (state: RootState) => state.dashboard.selectedSiteId;
export const selectDateRangePreset = (state: RootState) => state.dashboard.dateRangePreset;

export const selectSelectedSite = createSelector(
  [(_state: RootState, sites: Site[] | undefined) => sites, selectSelectedSiteId],
  (sites, selectedSiteId): Site | null => {
    if (!sites || sites.length === 0) {
      return null;
    }
    return sites.find((s) => s.siteId === selectedSiteId) ?? sites[0] ?? null;
  },
);

export function computeComparison(
  currentValue: number | null | undefined,
  previousValue: number | null | undefined,
): ComparisonIndicator | null {
  if (
    currentValue === null ||
    currentValue === undefined ||
    previousValue === null ||
    previousValue === undefined
  ) {
    return null;
  }

  if (previousValue === 0) {
    if (currentValue === 0) {
      return { direction: 'flat', percent: 0, label: 'Same as yesterday' };
    }
    return { direction: 'up', percent: 100, label: 'Up vs yesterday' };
  }

  const rawPct = ((currentValue - previousValue) / previousValue) * 100;
  const roundedPct = Math.round(Math.abs(rawPct));

  if (roundedPct === 0) {
    return { direction: 'flat', percent: 0, label: 'Same as yesterday' };
  }

  if (rawPct > 0) {
    return {
      direction: 'up',
      percent: roundedPct,
      label: `${roundedPct}% More than yesterday`,
    };
  }

  return {
    direction: 'down',
    percent: roundedPct,
    label: `${roundedPct}% Less than yesterday`,
  };
}

export const selectLiveOccupancyValue = createSelector(
  [
    (_state: RootState, occupancy: OccupancyResponse | undefined) => occupancy,
    (state: RootState, _occupancy: OccupancyResponse | undefined, siteId: string | undefined) =>
      siteId ? state.realtime.liveOccupancyBySite[siteId] : undefined,
  ],
  (occupancy, liveEntry): { value: number | null; isLiveSocket: boolean } => {
    if (liveEntry) {
      return { value: Math.round(liveEntry.count), isLiveSocket: true };
    }
    const buckets = occupancy?.buckets;
    if (!buckets || buckets.length === 0) {
      return { value: null, isLiveSocket: false };
    }
    const latestBucket = buckets[buckets.length - 1];
    return {
      value: latestBucket ? Math.round(latestBucket.avg) : null,
      isLiveSocket: false,
    };
  },
);

export const selectOccupancyChartSeries = createSelector(
  [
    (occupancy: OccupancyResponse | undefined) => occupancy?.buckets,
    (_occupancy: OccupancyResponse | undefined, timeZone: string) => timeZone,
  ],
  (buckets, timeZone): OccupancyChartPoint[] => {
    if (!buckets || buckets.length === 0) {
      return [];
    }
    return buckets.map((bucket) => ({
      utc: bucket.utc,
      label: formatHourTick(bucket.utc, timeZone),
      avg: Math.round(bucket.avg * 10) / 10,
    }));
  },
);

export const selectOccupancyComparison = createSelector(
  [
    (current: OccupancyResponse | undefined) => current?.buckets,
    (_current: OccupancyResponse | undefined, previous: OccupancyResponse | undefined) =>
      previous?.buckets,
  ],
  (currentBuckets, previousBuckets): ComparisonIndicator | null => {
    const currentLast =
      currentBuckets && currentBuckets.length > 0
        ? currentBuckets[currentBuckets.length - 1]?.avg
        : undefined;
    const prevLast =
      previousBuckets && previousBuckets.length > 0
        ? previousBuckets[previousBuckets.length - 1]?.avg
        : undefined;
    return computeComparison(currentLast, prevLast);
  },
);

export const selectDemographicsSummary = createSelector(
  [
    (demographics: DemographicsResponse | undefined) => demographics?.buckets,
    (_demographics: DemographicsResponse | undefined, timeZone: string) => timeZone,
  ],
  (buckets, timeZone): DemographicsSummary => {
    if (!buckets || buckets.length === 0) {
      return {
        total: 0,
        malePct: 0,
        femalePct: 0,
        pieData: [],
        series: [],
      };
    }

    let maleSum = 0;
    let femaleSum = 0;

    const series: DemographicsChartPoint[] = buckets.map((bucket) => {
      maleSum += bucket.male;
      femaleSum += bucket.female;
      return {
        utc: bucket.utc,
        label: formatHourTick(bucket.utc, timeZone),
        male: Math.round(bucket.male * 10) / 10,
        female: Math.round(bucket.female * 10) / 10,
      };
    });

    const total = maleSum + femaleSum;
    const malePct = total > 0 ? Math.round((maleSum / total) * 100) : 0;
    const femalePct = total > 0 ? 100 - malePct : 0;

    return {
      total,
      malePct,
      femalePct,
      pieData:
        total > 0
          ? [
              {
                name: 'Males',
                value: Math.round(maleSum),
                percentage: malePct,
                color: '#5ba4a0',
              },
              {
                name: 'Females',
                value: Math.round(femaleSum),
                percentage: femalePct,
                color: '#a8d5d2',
              },
            ]
          : [],
      series,
    };
  },
);

export function formatDwellSummary(minutes: number | null | undefined): string {
  return formatDwellCard(minutes);
}
