import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import {
  COVER_GALLERY,
  ITINERARY,
  SCHEDULE_PRICING,
  TOUR_BASICS,
  TOUR_FORM,
  TOUR_POLICIES,
} from '@/constants/strings';
import type { MetaOption, TourDetails, TourDuplicate } from '@/constants/types';
import TourForm from './TourForm';
import TourFormSkeleton from './TourFormSkeleton';
import { MOCK_TOUR_DETAILS, MOCK_TOUR_DUPLICATE } from './TourForm.mocks';

describe('TourForm', () => {
  const categories: MetaOption[] = [{ id: 6, value: 'Beach', label: 'Beach' }];

  // jsdom has no object URLs, which the photo previews use
  beforeEach(() => {
    URL.createObjectURL = vi.fn(() => 'blob:preview');
    URL.revokeObjectURL = vi.fn();
  });

  const cover = new File(['cover'], 'cover.jpg', { type: 'image/jpeg' });
  const photo = new File(['photo'], 'beach.jpg', { type: 'image/jpeg' });

  const setup = (tour?: TourDetails, duplicate?: TourDuplicate) => {
    const onSave = vi.fn();
    render(<TourForm categories={categories} tour={tour} duplicate={duplicate} onSave={onSave} />);
    return { onSave };
  };

  // Basics and Itinerary both have "Description" fields, so look each field up within its card
  const card = (name: string) => within(screen.getByRole('region', { name }));

  // A string matches the label loosely, to allow for the required marker
  const change = (cardName: string, label: string | RegExp, value: string) =>
    fireEvent.change(card(cardName).getByLabelText(label, { exact: false }), {
      target: { value },
    });

  const pick = (label: string, option: string) => {
    // Loose, to allow for the required marker
    fireEvent.click(screen.getByLabelText(label, { exact: false }));
    fireEvent.click(screen.getByRole('option', { name: option }));
  };

  const fillValidTour = () => {
    change(TOUR_BASICS.TITLE, TOUR_BASICS.TOUR_TITLE, 'Goa beach escape');
    change(TOUR_BASICS.TITLE, TOUR_BASICS.DESTINATION, 'Goa');
    pick(TOUR_BASICS.CATEGORY, 'Beach');
    change(SCHEDULE_PRICING.TITLE, SCHEDULE_PRICING.DURATION, '3');
    change(SCHEDULE_PRICING.TITLE, SCHEDULE_PRICING.DEPARTURE_DATE, '2026-11-20');
    change(SCHEDULE_PRICING.TITLE, SCHEDULE_PRICING.PRICE, '15000');
    change(SCHEDULE_PRICING.TITLE, SCHEDULE_PRICING.CAPACITY, '12');
    change(SCHEDULE_PRICING.TITLE, SCHEDULE_PRICING.GUIDE, 'Arjun Mehta');
    // Anchored, as "Title" alone also matches the day's "Day 1: Untitled" heading
    change(ITINERARY.TITLE, new RegExp(`^${ITINERARY.DAY_TITLE}`), 'Arrival');
    change(ITINERARY.TITLE, ITINERARY.LOCATION, 'Panaji');
    change(ITINERARY.TITLE, ITINERARY.DESCRIPTION, 'Check in and sunset walk');
    change(TOUR_POLICIES.TITLE, TOUR_POLICIES.INCLUSIONS, 'Breakfast');
    fireEvent.change(screen.getByTestId('CoverImageInput'), { target: { files: [cover] } });
    fireEvent.change(screen.getByTestId('GalleryInput'), { target: { files: [photo] } });
  };

  it('renders the header, actions and every card', () => {
    setup();
    expect(
      screen.getByRole('heading', { level: 1, name: TOUR_FORM.CREATE_TITLE }),
    ).toBeInTheDocument();
    expect(screen.getByText(TOUR_FORM.CREATE_DESCRIPTION)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: TOUR_FORM.SAVE_DRAFT })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: TOUR_FORM.PUBLISH })).toBeInTheDocument();
    [TOUR_BASICS.TITLE, ITINERARY.TITLE, TOUR_POLICIES.TITLE, SCHEDULE_PRICING.TITLE].forEach(
      (name) => expect(screen.getByRole('region', { name })).toBeInTheDocument(),
    );
  });

  it('starts with one itinerary day and an empty cancellation policy', () => {
    setup();
    expect(
      card(ITINERARY.TITLE).getAllByLabelText(ITINERARY.LOCATION, { exact: false }),
    ).toHaveLength(1);
    expect(screen.getByLabelText(TOUR_POLICIES.CANCELLATION_POLICY)).toHaveValue('');
  });

  it('publishes the tour with every card’s values', async () => {
    const { onSave } = setup();
    fillValidTour();
    fireEvent.click(screen.getByRole('button', { name: TOUR_FORM.PUBLISH }));
    await waitFor(() => expect(onSave).toHaveBeenCalled());
    expect(onSave).toHaveBeenCalledWith(
      {
        title: 'Goa beach escape',
        destination: 'Goa',
        categoryId: '6',
        description: '',
        coverImage: cover,
        gallery: [photo],
        durationDays: 3,
        departureDate: '2026-11-20',
        returnDate: '2026-11-22',
        price: 15000,
        capacity: 12,
        guide: 'Arjun Mehta',
        itinerary: [
          { title: 'Arrival', location: 'Panaji', description: 'Check in and sunset walk' },
        ],
        inclusions: 'Breakfast',
        exclusions: '',
        cancellationPolicy: '',
      },
      'published',
    );
  });

  it('saves a draft with the draft status', async () => {
    const { onSave } = setup();
    fillValidTour();
    fireEvent.click(screen.getByRole('button', { name: TOUR_FORM.SAVE_DRAFT }));
    await waitFor(() => expect(onSave).toHaveBeenCalled());
    expect(onSave.mock.calls[0][1]).toBe('draft');
  });

  it('shows the errors of every card and does not save an empty tour', async () => {
    const { onSave } = setup();
    fireEvent.click(screen.getByRole('button', { name: TOUR_FORM.PUBLISH }));
    expect(await screen.findByText('Enter a tour title')).toBeInTheDocument();
    expect(screen.getByText('Enter a destination')).toBeInTheDocument();
    expect(screen.getByText('Pick a category')).toBeInTheDocument();
    expect(screen.getByText('Enter a price per person')).toBeInTheDocument();
    expect(screen.getByText('Enter the guide’s name')).toBeInTheDocument();
    expect(screen.getByText('Enter a title for the day')).toBeInTheDocument();
    expect(screen.getByText(COVER_GALLERY.COVER_REQUIRED)).toBeInTheDocument();
    expect(screen.getByText(COVER_GALLERY.GALLERY_REQUIRED)).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });

  it('does not save a draft without a cover and a gallery photo', async () => {
    const { onSave } = setup();
    fillValidTour();
    fireEvent.click(screen.getByRole('button', { name: COVER_GALLERY.REMOVE }));
    fireEvent.click(screen.getByRole('button', { name: `${COVER_GALLERY.REMOVE_PHOTO} 1` }));
    fireEvent.click(screen.getByRole('button', { name: TOUR_FORM.SAVE_DRAFT }));
    expect(await screen.findByText(COVER_GALLERY.COVER_REQUIRED)).toBeInTheDocument();
    expect(screen.getByText(COVER_GALLERY.GALLERY_REQUIRED)).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });

  describe('editing a saved tour', () => {
    // MOCK_TOUR_DETAILS' category (Nature) isn't in `categories`, so it's added as an option
    it('shows the edit header and a single Update button', () => {
      setup(MOCK_TOUR_DETAILS);
      expect(
        screen.getByRole('heading', { level: 1, name: TOUR_FORM.EDIT_TITLE }),
      ).toBeInTheDocument();
      expect(screen.getByText('Coorg Weekend Escape · Published')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: TOUR_FORM.UPDATE })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: TOUR_FORM.SAVE_DRAFT })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: TOUR_FORM.PUBLISH })).not.toBeInTheDocument();
    });

    it('fills every card with the saved tour', () => {
      setup(MOCK_TOUR_DETAILS);
      expect(
        card(TOUR_BASICS.TITLE).getByLabelText(TOUR_BASICS.TOUR_TITLE, { exact: false }),
      ).toHaveValue('Coorg Weekend Escape');
      expect(screen.getByLabelText(TOUR_BASICS.CATEGORY, { exact: false })).toHaveValue('Nature');
      expect(screen.getByLabelText(SCHEDULE_PRICING.GUIDE, { exact: false })).toHaveValue(
        'Arjun Mehta',
      );
      expect(screen.getByLabelText(SCHEDULE_PRICING.PRICE, { exact: false })).toHaveValue('12500');
      expect(
        card(ITINERARY.TITLE).getAllByLabelText(ITINERARY.LOCATION, { exact: false }),
      ).toHaveLength(2);
      expect(screen.getByLabelText(TOUR_POLICIES.INCLUSIONS)).toHaveValue('Stay\nBreakfast');
    });

    it('updates a live tour with its edits, keeping its status', async () => {
      const { onSave } = setup(MOCK_TOUR_DETAILS);
      change(TOUR_BASICS.TITLE, TOUR_BASICS.TOUR_TITLE, 'Coorg Long Weekend');
      fireEvent.click(screen.getByRole('button', { name: TOUR_FORM.UPDATE }));
      await waitFor(() => expect(onSave).toHaveBeenCalled());
      expect(onSave).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Coorg Long Weekend',
          categoryId: '1',
          coverImage: { url: MOCK_TOUR_DETAILS.coverImageUrl },
          guide: 'Arjun Mehta',
        }),
        'published',
      );
    });

    it.each([
      [TOUR_FORM.SAVE_DRAFT, 'draft'],
      [TOUR_FORM.PUBLISH, 'published'],
    ] as const)('offers a draft %s, saving it as %s', async (button, status) => {
      const { onSave } = setup({ ...MOCK_TOUR_DETAILS, status: 'draft' });
      expect(screen.queryByRole('button', { name: TOUR_FORM.UPDATE })).not.toBeInTheDocument();
      change(TOUR_BASICS.TITLE, TOUR_BASICS.TOUR_TITLE, 'Coorg Long Weekend');
      fireEvent.click(screen.getByRole('button', { name: button }));
      await waitFor(() => expect(onSave).toHaveBeenCalled());
      expect(onSave).toHaveBeenCalledWith(
        expect.objectContaining({ title: 'Coorg Long Weekend' }),
        status,
      );
    });

    it('does not update a saved tour that has no photos until they are added', async () => {
      const { onSave } = setup({ ...MOCK_TOUR_DETAILS, coverImageUrl: null, gallery: [] });
      fireEvent.click(screen.getByRole('button', { name: TOUR_FORM.UPDATE }));
      expect(await screen.findByText(COVER_GALLERY.COVER_REQUIRED)).toBeInTheDocument();
      expect(screen.getByText(COVER_GALLERY.GALLERY_REQUIRED)).toBeInTheDocument();
      expect(onSave).not.toHaveBeenCalled();
    });
  });

  describe('editing a live tour', () => {
    // As GET /agency/tours/{id} sends a published tour with 12 seats booked
    const live: TourDetails = {
      ...MOCK_TOUR_DETAILS,
      editRules: {
        lockedFields: ['departureDate', 'returnDate', 'durationDays', 'destination'],
        restrictions: {
          inclusions: 'add_only',
          exclusions: 'remove_only',
          itinerary: 'wording_only',
          capacity: 'min_booked_seats',
        },
        minCapacity: 12,
        canUnpublish: false,
        canDelete: false,
        canEditMedia: true,
      },
    };
    const field = (label: string) => screen.getByLabelText(label, { exact: false });
    const update = () => fireEvent.click(screen.getByRole('button', { name: TOUR_FORM.UPDATE }));

    it('says the tour is live and offers a single Update', () => {
      setup(live);
      expect(screen.getByRole('note')).toHaveTextContent(TOUR_FORM.LIVE_TITLE);
      expect(screen.getByRole('button', { name: TOUR_FORM.UPDATE })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: TOUR_FORM.PUBLISH })).not.toBeInTheDocument();
    });

    it('makes the locked fields read-only and keeps the rest editable', () => {
      setup(live);
      [
        TOUR_BASICS.DESTINATION,
        SCHEDULE_PRICING.DURATION,
        SCHEDULE_PRICING.DEPARTURE_DATE,
        SCHEDULE_PRICING.RETURN_DATE,
        // Locked by the app, though the API would take it
        SCHEDULE_PRICING.PRICE,
      ].forEach((label) => expect(field(label)).toHaveAttribute('readonly'));
      [SCHEDULE_PRICING.CAPACITY, SCHEDULE_PRICING.GUIDE].forEach((label) =>
        expect(field(label)).not.toHaveAttribute('readonly'),
      );
      expect(screen.getAllByText(TOUR_FORM.LOCKED_HINT)).toHaveLength(5);
    });

    it('keeps the itinerary’s days, letting only their wording change', () => {
      setup(live);
      expect(screen.getByText(TOUR_FORM.WORDING_ONLY_HINT)).toBeInTheDocument();
      const itinerary = card(ITINERARY.TITLE);
      expect(itinerary.queryByRole('button', { name: ITINERARY.ADD_DAY })).not.toBeInTheDocument();
      expect(
        itinerary.queryByRole('button', { name: ITINERARY.REMOVE_DAY }),
      ).not.toBeInTheDocument();
    });

    it('saves the allowed edits as published, with the locked values unchanged', async () => {
      const { onSave } = setup(live);
      change(TOUR_BASICS.TITLE, TOUR_BASICS.TOUR_TITLE, 'Coorg Long Weekend');
      change(SCHEDULE_PRICING.TITLE, SCHEDULE_PRICING.GUIDE, 'Priya Nair');
      change(TOUR_POLICIES.TITLE, TOUR_POLICIES.INCLUSIONS, 'Stay\nBreakfast\nJeep safari');
      change(TOUR_POLICIES.TITLE, TOUR_POLICIES.EXCLUSIONS, '');
      update();
      await waitFor(() => expect(onSave).toHaveBeenCalled());
      expect(onSave).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Coorg Long Weekend',
          guide: 'Priya Nair',
          price: live.price,
          destination: live.destination,
          departureDate: live.departureDate,
          returnDate: live.returnDate,
          durationDays: live.durationDays,
        }),
        'published',
      );
    });

    it('refuses the changes the API won’t take', async () => {
      const { onSave } = setup(live);
      change(SCHEDULE_PRICING.TITLE, SCHEDULE_PRICING.CAPACITY, '10');
      change(TOUR_POLICIES.TITLE, TOUR_POLICIES.INCLUSIONS, 'Stay');
      change(TOUR_POLICIES.TITLE, TOUR_POLICIES.EXCLUSIONS, 'Flights\nVisa');
      update();

      expect(
        await screen.findByText(`12 ${TOUR_FORM.MIN_CAPACITY_HINT}`, {
          selector: '[role="alert"], p, span',
        }),
      ).toBeInTheDocument();
      // The policy card renders its errors separately, possibly a frame later on a slow machine
      expect(await screen.findByText(`${TOUR_FORM.KEEP_INCLUSIONS} Breakfast`)).toBeInTheDocument();
      expect(await screen.findByText(`${TOUR_FORM.NO_NEW_EXCLUSIONS} Visa`)).toBeInTheDocument();
      expect(onSave).not.toHaveBeenCalled();
    });

    it('disables the photos when the API says media can’t change', () => {
      setup({ ...live, editRules: { ...live.editRules!, canEditMedia: false } });
      expect(screen.getByRole('button', { name: COVER_GALLERY.REMOVE })).toBeDisabled();
    });
  });

  describe('duplicating a tour', () => {
    it('shows the duplicate header with the create actions', () => {
      setup(undefined, MOCK_TOUR_DUPLICATE);
      expect(
        screen.getByRole('heading', { level: 1, name: TOUR_FORM.DUPLICATE_TITLE }),
      ).toBeInTheDocument();
      expect(screen.getByText(TOUR_FORM.DUPLICATE_DESCRIPTION)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: TOUR_FORM.SAVE_DRAFT })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: TOUR_FORM.PUBLISH })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: TOUR_FORM.UPDATE })).not.toBeInTheDocument();
    });

    it('fills the form from the source tour, without dates', () => {
      setup(undefined, MOCK_TOUR_DUPLICATE);
      expect(
        card(TOUR_BASICS.TITLE).getByLabelText(TOUR_BASICS.TOUR_TITLE, { exact: false }),
      ).toHaveValue('Coorg Weekend Escape (Copy)');
      expect(screen.getByLabelText(TOUR_BASICS.CATEGORY, { exact: false })).toHaveValue('Nature');
      expect(screen.getByLabelText(SCHEDULE_PRICING.PRICE, { exact: false })).toHaveValue('12500');
    });

    it('asks for new dates before saving', async () => {
      const { onSave } = setup(undefined, MOCK_TOUR_DUPLICATE);
      fireEvent.click(screen.getByRole('button', { name: TOUR_FORM.SAVE_DRAFT }));
      expect(await screen.findByText('Pick a departure date')).toBeInTheDocument();
      expect(onSave).not.toHaveBeenCalled();
    });

    it('saves with the source photos kept by id', async () => {
      const { onSave } = setup(undefined, {
        ...MOCK_TOUR_DUPLICATE,
        departureDate: '2027-01-10',
        returnDate: '2027-01-12',
      });
      fireEvent.click(screen.getByRole('button', { name: TOUR_FORM.PUBLISH }));
      await waitFor(() => expect(onSave).toHaveBeenCalled());
      expect(onSave).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Coorg Weekend Escape (Copy)',
          coverImage: { id: 20, url: 'https://example.com/cover.jpg' },
          departureDate: '2027-01-10',
        }),
        'published',
      );
    });
  });
});

describe('TourFormSkeleton', () => {
  it('announces that the tour is loading', () => {
    render(<TourFormSkeleton />);
    expect(screen.getByRole('status', { name: TOUR_FORM.LOADING })).toBeInTheDocument();
  });
});
