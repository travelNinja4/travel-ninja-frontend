import { parseTourBookingsQuery, tourBookingsHref } from './tourBookingsQuery';

describe('parseTourBookingsQuery', () => {
  it('reads the page and search', () => {
    expect(parseTourBookingsQuery({ page: '2', q: '  tara ' })).toEqual({
      page: 2,
      search: 'tara',
    });
  });

  it('falls back to page 1 and no search for invalid values', () => {
    expect(parseTourBookingsQuery({ page: '-1', q: '   ' })).toEqual({
      page: 1,
      search: undefined,
    });
  });
});

describe('tourBookingsHref', () => {
  it('leaves out page 1 and an empty search', () => {
    expect(tourBookingsHref(4)).toBe('/bookings/4');
    expect(tourBookingsHref(4, { page: 1 })).toBe('/bookings/4');
  });

  it('adds the page and search', () => {
    expect(tourBookingsHref(4, { page: 2, search: 'rao' })).toBe('/bookings/4?page=2&q=rao');
  });
});
