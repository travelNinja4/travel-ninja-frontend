import { ReactNode } from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { FormProvider, useForm } from 'react-hook-form';
import { SCHEDULE_PRICING, TOUR_FORM } from '@/constants/strings';
import type { TourSchedule } from '@/constants/types';
import SchedulePricing from './SchedulePricing';

describe('SchedulePricing', () => {
  const defaults: TourSchedule = {
    durationDays: 3,
    departureDate: '2026-11-20',
    returnDate: '2026-11-22',
    price: 15000,
    capacity: 12,
    guide: 'Arjun Mehta',
  };

  /** The parent form SchedulePricing registers on; submitting it reports the values **/
  function Form({ children, onSubmit }: { children: ReactNode; onSubmit: (v: unknown) => void }) {
    const methods = useForm<TourSchedule>({ defaultValues: defaults });
    return (
      <FormProvider {...methods}>
        <form onSubmit={methods.handleSubmit(onSubmit)}>
          {children}
          <button type="submit">Save</button>
        </form>
      </FormProvider>
    );
  }

  const setup = (props = {}) => {
    const onSubmit = vi.fn();
    render(
      <Form onSubmit={onSubmit}>
        <SchedulePricing {...props} />
      </Form>,
    );
    const submit = async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Save' }));
      await waitFor(() => expect(onSubmit).toHaveBeenCalled());
      return onSubmit.mock.calls[0][0];
    };
    return { submit };
  };

  // Loose, to allow for the required marker
  const field = (label: string) => screen.getByLabelText(label, { exact: false });
  const change = (label: string, value: string) =>
    fireEvent.change(field(label), { target: { value } });

  it('renders the title and every field with the form values', () => {
    setup();
    expect(screen.getByRole('region', { name: SCHEDULE_PRICING.TITLE })).toBeInTheDocument();
    expect(field(SCHEDULE_PRICING.DURATION)).toHaveValue('3');
    expect(field(SCHEDULE_PRICING.DEPARTURE_DATE)).toHaveValue('2026-11-20');
    expect(field(SCHEDULE_PRICING.RETURN_DATE)).toHaveValue('2026-11-22');
    expect(field(SCHEDULE_PRICING.PRICE)).toHaveValue('15000');
    expect(field(SCHEDULE_PRICING.CAPACITY)).toHaveValue('12');
    expect(field(SCHEDULE_PRICING.GUIDE)).toHaveValue('Arjun Mehta');
  });

  it('submits the entered values, with numbers as numbers', async () => {
    const { submit } = setup();
    change(SCHEDULE_PRICING.PRICE, '18000');
    change(SCHEDULE_PRICING.CAPACITY, '20');
    expect(await submit()).toEqual({ ...defaults, price: 18000, capacity: 20 });
  });

  it('moves the return date when the duration changes', async () => {
    const { submit } = setup();
    change(SCHEDULE_PRICING.DURATION, '5');
    expect(field(SCHEDULE_PRICING.RETURN_DATE)).toHaveValue('2026-11-24');
    expect(await submit()).toMatchObject({ durationDays: 5, returnDate: '2026-11-24' });
  });

  it('moves the return date when the departure date changes', () => {
    setup();
    change(SCHEDULE_PRICING.DEPARTURE_DATE, '2026-12-30');
    expect(field(SCHEDULE_PRICING.RETURN_DATE)).toHaveValue('2027-01-01');
  });

  it('updates the duration when the return date changes', async () => {
    const { submit } = setup();
    change(SCHEDULE_PRICING.RETURN_DATE, '2026-11-26');
    expect(field(SCHEDULE_PRICING.DURATION)).toHaveValue('7');
    expect(await submit()).toMatchObject({ durationDays: 7, returnDate: '2026-11-26' });
  });

  it('leaves the dates alone when the duration is cleared', () => {
    setup();
    change(SCHEDULE_PRICING.DURATION, '');
    expect(field(SCHEDULE_PRICING.RETURN_DATE)).toHaveValue('2026-11-22');
  });

  it('does not let the return date go before departure', () => {
    setup();
    change(SCHEDULE_PRICING.DEPARTURE_DATE, '2026-12-01');
    expect(field(SCHEDULE_PRICING.RETURN_DATE)).toHaveAttribute('min', '2026-12-01');
  });

  it('submits the guide’s name as typed', async () => {
    const { submit } = setup();
    change(SCHEDULE_PRICING.GUIDE, 'Priya Nair');
    expect(await submit()).toMatchObject({ guide: 'Priya Nair' });
  });

  it('marks every field as required', () => {
    setup();
    [
      SCHEDULE_PRICING.DURATION,
      SCHEDULE_PRICING.DEPARTURE_DATE,
      SCHEDULE_PRICING.RETURN_DATE,
      SCHEDULE_PRICING.PRICE,
      SCHEDULE_PRICING.CAPACITY,
      SCHEDULE_PRICING.GUIDE,
    ].forEach((label) => expect(field(label)).toBeRequired());
  });

  it('uses plain text boxes with a numeric keypad for numbers, so there are no spinner arrows', () => {
    setup();
    [SCHEDULE_PRICING.DURATION, SCHEDULE_PRICING.PRICE, SCHEDULE_PRICING.CAPACITY].forEach(
      (label) => {
        expect(field(label)).toHaveAttribute('type', 'text');
        expect(field(label)).toHaveAttribute('inputmode', 'numeric');
      },
    );
  });

  it('reads a typed guide name as text, not a list', () => {
    setup();
    expect(field(SCHEDULE_PRICING.GUIDE)).toHaveAttribute('type', 'text');
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
  });

  it('shows the errors set on the form', async () => {
    function WithErrors() {
      const methods = useForm<TourSchedule>({ defaultValues: defaults });
      return (
        <FormProvider {...methods}>
          <SchedulePricing />
          <button
            type="button"
            onClick={() => {
              methods.setError('price', { message: 'Enter a price' });
              methods.setError('guide', { message: 'Enter the guide’s name' });
            }}
          >
            Fail
          </button>
        </FormProvider>
      );
    }
    render(<WithErrors />);
    fireEvent.click(screen.getByRole('button', { name: 'Fail' }));
    expect(await screen.findByText('Enter a price')).toBeInTheDocument();
    expect(screen.getByText('Enter the guide’s name')).toBeInTheDocument();
  });

  it('makes the locked fields read-only, with a hint, and shows the booked seats', () => {
    setup({ locked: new Set(['departureDate', 'returnDate']), minCapacity: 8 });
    expect(field(SCHEDULE_PRICING.DEPARTURE_DATE)).toHaveAttribute('readonly');
    expect(field(SCHEDULE_PRICING.RETURN_DATE)).toHaveAttribute('readonly');
    expect(field(SCHEDULE_PRICING.PRICE)).not.toHaveAttribute('readonly');
    expect(screen.getAllByText(TOUR_FORM.LOCKED_HINT)).toHaveLength(2);
    expect(screen.getByText(`8 ${TOUR_FORM.MIN_CAPACITY_HINT}`)).toBeInTheDocument();
  });

  it('disables every field', () => {
    setup({ disabled: true });
    expect(field(SCHEDULE_PRICING.DURATION)).toBeDisabled();
    expect(field(SCHEDULE_PRICING.GUIDE)).toBeDisabled();
  });
});
