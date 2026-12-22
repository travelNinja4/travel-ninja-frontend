/**
 * Server-only calls for shared reference data, fetched in Server Components and passed down as props.
 */

import 'server-only';
import { http } from './http';
import {
  Country,
  IndianState,
  IndianStateDistricts,
  MetaOptionKey,
  MetaOptions,
  Region,
} from '@/constants/types';

const ONE_HOUR = 60 * 60;
const ONE_DAY = ONE_HOUR * 24;

/** Cache tag of the meta options. Revalidate it after changing categories so dropdowns pick it up. */
export const META_OPTIONS_TAG = 'meta-options';

export const commonService = {
  async getCountries(): Promise<Country[]> {
    const res = await http.get<{ data: Country[] }>('/api/countries', {
      next: { revalidate: ONE_DAY },
    });
    return res?.data ?? [];
  },

  /**
   * Active Indian states and union territories, sorted A-Z, for address fields. Public, so it works
   * before sign up. They rarely change, so cached for a day.
   */
  async getStates(): Promise<IndianState[]> {
    const res = await http.get<{ data: IndianState[] }>('/api/india/states', {
      next: { revalidate: ONE_DAY },
    });
    return res?.data ?? [];
  },

  /**
   * Active districts of one state, sorted A-Z, for the District field once a state is picked.
   * Public, cached for a day. An unknown state id is a 404 (STATE_NOT_FOUND).
   */
  async getDistricts(stateId: number): Promise<Region[]> {
    const res = await http.get<{ data: IndianStateDistricts }>(
      `/api/india/states/${stateId}/districts`,
      { next: { revalidate: ONE_DAY } },
    );
    return res?.data?.districts ?? [];
  },

  /**
   * Active lookup values for dropdowns (tour statuses, categories). They rarely change, so the
   * response is kept in the Next.js data cache: navigating between pages or filters reuses it
   * instead of calling the API again. The cache key includes the cookie header, so each session
   * gets its own entry.
   */
  async getMetaOptions(keys: MetaOptionKey[]): Promise<MetaOptions> {
    // Sorted so the same keys in any order share one cache entry
    const res = await http.post<{ data: Partial<MetaOptions> }>(
      '/agency/meta/options',
      { keys: [...new Set(keys)].sort() },
      { cache: 'force-cache', next: { revalidate: ONE_HOUR, tags: [META_OPTIONS_TAG] } },
    );
    return {
      tour_status: res?.data?.tour_status ?? [],
      tour_category: res?.data?.tour_category ?? [],
    };
  },
};
