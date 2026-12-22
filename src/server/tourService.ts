/**
 * Server-only calls to the backend /agency/tours endpoints, fetched in Server Components and passed down
 * as props. The access token cookie is forwarded by the http client.
 */

import 'server-only';
import { http } from './http';
import type {
  CreateTourPayload,
  Tour,
  TourDetails,
  TourDuplicate,
  TourPage,
  TourPhoto,
  TourSearch,
  UpdateTourPayload,
} from '@/constants/types';

/** Tours shown per page on the tours screen */
export const TOURS_PAGE_SIZE = 12;

interface SearchToursParams extends TourSearch {
  /** 1-based */
  page: number;
  /** 1–100 */
  pageSize?: number;
}

export const tourService = {
  /**
   * One page of the signed-in agency's tours, newest `updatedAt` first. Searching, filtering and
   * paging all happen in the API, so only the tours on screen are sent. Not cached: tours change
   * as the agency edits them.
   */
  async searchTours({
    page,
    pageSize = TOURS_PAGE_SIZE,
    search,
    status,
    categoryId,
  }: SearchToursParams): Promise<TourPage> {
    // Unset filters are left out of the body (JSON.stringify drops undefined)
    const res = await http.post<{ data: { tours: Tour[]; total: number } }>(
      '/agency/tours/search',
      {
        search: search || undefined,
        status,
        categoryId,
        limit: pageSize,
        offset: (page - 1) * pageSize,
      },
    );
    const total = res?.data?.total ?? 0;
    return {
      tours: res?.data?.tours ?? [],
      page,
      total,
      pageCount: Math.ceil(total / pageSize),
    };
  },

  /**
   * One of the signed-in agency's tours, with its itinerary and gallery. Throws an ApiError with
   * status 404 when the tour doesn't exist or belongs to another agency. Not cached, so the edit
   * screen always opens on the latest saved values.
   */
  async getTour(id: number): Promise<TourDetails> {
    const res = await http.get<{ data: TourDetails }>(`/agency/tours/${id}`);
    return res.data;
  },

  /**
   * One of the signed-in agency's tours, shaped like the create form, to prefill the duplicate
   * tour screen. Saves nothing. Throws an ApiError with status 404 when the tour doesn't exist or
   * belongs to another agency. Not cached, so it copies the latest saved values.
   */
  async getDuplicate(id: number): Promise<TourDuplicate> {
    const res = await http.get<{ data: TourDuplicate }>(`/agency/tours/${id}/duplicate`);
    return res.data;
  },

  /**
   * Creates a tour owned by the signed-in agency, as a draft or published depending on
   * `payload.status`. With `duplicateOfTourId` it saves a duplicate, copying the source's photos
   * listed in `copyMediaIds`. Throws an ApiError with status 400 for an unknown or inactive category,
   * 403 for a non-agency user and 422 when the API rejects a field.
   */
  async createTour(payload: CreateTourPayload): Promise<TourDetails> {
    const res = await http.post<{ data: TourDetails }>('/agency/tours/create-tour', payload);
    return res.data;
  },

  /**
   * Updates the given fields of one of the signed-in agency's tours; fields left out keep their
   * saved values. Throws an ApiError with status 404 when the tour doesn't exist or belongs to
   * another agency and 422 when the API rejects a field.
   */
  async updateTour(id: number, payload: UpdateTourPayload): Promise<TourDetails> {
    const res = await http.patch<{ data: TourDetails }>(`/agency/tours/${id}`, payload);
    return res.data;
  },

  /**
   * Makes a draft live. The returned status is `published`, or `ongoing` / `completed` when its
   * dates have already started / ended. Throws an ApiError with status 400 when the tour has no
   * departure or return date, and 404 when it doesn't exist or belongs to another agency.
   */
  async publishTour(id: number): Promise<TourDetails> {
    const res = await http.post<{ data: TourDetails }>(`/agency/tours/${id}/publish`, undefined);
    return res.data;
  },

  /**
   * Deletes one of the signed-in agency's tours with its itinerary and photos. Throws an ApiError
   * with status 404 when the tour doesn't exist or belongs to another agency.
   */
  async deleteTour(id: number): Promise<void> {
    await http.delete(`/agency/tours/${id}`);
  },

  /**
   * Uploads one photo to the tour: a cover replaces the current one, a gallery photo goes after
   * the others. The API accepts JPEG, PNG or WebP up to 5 MB and at most 20 gallery photos.
   */
  async uploadPhoto(id: number, file: File, kind: TourPhoto['kind']): Promise<void> {
    const body = new FormData();
    body.append('file', file);
    body.append('kind', kind);
    await http.post(`/agency/tours/${id}/media`, body);
  },

  /** Removes one of the tour's photos (`TourPhoto.id`) and its stored file */
  async deletePhoto(id: number, photoId: number): Promise<void> {
    await http.delete(`/agency/tours/${id}/media/${photoId}`);
  },
};
