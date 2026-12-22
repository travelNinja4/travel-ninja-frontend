import { parseTourBookingsQuery, tourBookingsHref } from './tourBookingsQuery';

describe('parseTourBookingsQuery', () => {
  it('reads the page, status and search', () => {
    expect(parseTourBookingsQuery({ page: '2', status: 'pending', q: '  tara ' })).toEqual({
      page: 2,
      status: 'pending',
      search: 'tara',
    });
  });

  it('falls back to page 1 and no filter for invalid values', () => {
    expect(parseTourBookingsQuery({ page: '-1', status: 'lost', q: '   ' })).toEqual({
      page: 1,
      status: undefined,
      search: undefined,
    });
  });
});

describe('tourBookingsHref', () => {
  it('leaves out page 1 and unset filters', () => {
    expect(tourBookingsHref(4)).toBe('/bookings/4');
    expect(tourBookingsHref(4, { page: 1 })).toBe('/bookings/4');
  });

  it('adds the page and filters', () => {
    expect(tourBookingsHref(4, { page: 2, status: 'confirmed', search: 'rao' })).toBe(
      '/bookings/4?page=2&status=confirmed&q=rao',
    );
  });
});
