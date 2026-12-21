/**
 * Create-account form: agency and contact details, business email, mobile number, business
 * address, PAN (with the name on it) and an optional GSTIN, password and terms. The app is
 * India-only, so there's no country field and the mobile number is always +91. Validates with
 * `createAccountSchema`, then calls the `registerAction` server action, which emails an OTP, and
 * sends the user to email verification. The mobile number isn't verified.
 *
 * The page handles layout (AuthLayout) and fetches the states; a state's districts load through
 * `getDistricts` once it's picked.
 */
'use client';

import { useMemo, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import clsx from 'clsx';
import { registerAction } from '@/actions/auth';
import AppLink from '@/components/AppLink';
import Button from '@/components/Button';
import CheckBox from '@/components/CheckBox';
import Dropdown from '@/components/Dropdown';
import { DropdownOption } from '@/components/Dropdown/Dropdown';
import InputField from '@/components/InputField';
import MobileNumberInput from '@/components/MobileNumberInput';
import TextArea from '@/components/TextArea';
import { Body, BodyLg, Heading2 } from '@/components/Typography';
import { NOTIFICATION_TYPES, ROUTES, STRINGS } from '@/constants/strings';
import type { ActionResult, Region } from '@/constants/types';
import { useNotification } from '@/providers/NotificationProvider';
import {
  createAccountSchema,
  MOBILE_NUMBER_LENGTH,
  type CreateAccountFormValues,
} from './CreateAccountSchema';
import styles from './CreateAccountForm.module.scss';

const DIAL_CODE = '+91';

const toOptions = (regions: Region[]): DropdownOption<string>[] =>
  regions.map(({ id, name }) => ({ value: String(id), label: name }));

/** Label of the option whose value (a state or district id) the dropdown holds */
const labelOf = (options: DropdownOption<string>[], value: string) =>
  options.find((option) => option.value === value)?.label ?? '';

interface CreateAccountFormProps {
  /** Indian states and union territories from the API, fetched on the server by the page */
  states: Region[];
  /** Loads a state's districts, e.g. `getDistrictsAction` */
  getDistricts: (stateId: number) => Promise<ActionResult<Region[]>>;
}

export default function CreateAccountForm({ states, getDistricts }: CreateAccountFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const { showNotification } = useNotification();

  const stateOptions = useMemo(() => toOptions(states), [states]);
  const [districtOptions, setDistrictOptions] = useState<DropdownOption<string>[]>([]);
  const [districtsError, setDistrictsError] = useState<string>();
  const [isLoadingDistricts, startLoadingDistricts] = useTransition();
  // The state whose districts were asked for last, so a slower earlier reply can't overwrite them
  const districtsFor = useRef('');

  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<CreateAccountFormValues>({
    resolver: zodResolver(createAccountSchema),
    defaultValues: {
      agencyName: '',
      fullName: '',
      email: '',
      mobileNumber: '',
      address: '',
      state: '',
      district: '',
      city: '',
      pincode: '',
      pan: '',
      panName: '',
      gstin: '',
      password: '',
      confirmPassword: '',
      termStatus: false,
    },
  });

  const stateId = useWatch({ control, name: 'state' });

  // A new state's districts replace the old ones, so its district starts empty
  const onStateChange = (picked: string) => {
    setValue('district', '');
    districtsFor.current = picked;
    setDistrictOptions([]);
    setDistrictsError(undefined);
    startLoadingDistricts(async () => {
      const result = await getDistricts(Number(picked));
      if (districtsFor.current !== picked) return;
      startLoadingDistricts(() => {
        setDistrictOptions(result.success ? toOptions(result.data) : []);
        setDistrictsError(result.success ? undefined : result.errors[0]);
      });
    });
  };

  const onSubmit = ({
    agencyName,
    fullName,
    email,
    mobileNumber,
    address,
    state,
    district,
    city,
    pincode,
    pan,
    panName,
    gstin,
    password,
  }: CreateAccountFormValues) => {
    startTransition(async () => {
      const result = await registerAction({
        agencyName,
        fullName,
        email,
        phoneNumber: `${DIAL_CODE}-${mobileNumber}`,
        address,
        // The dropdowns hold ids; the API stores names
        state: labelOf(stateOptions, state),
        district: labelOf(districtOptions, district),
        city,
        pincode,
        pan,
        panName,
        // Optional: left out rather than sent empty
        ...(gstin && { gstin }),
        password,
        termStatus: true,
      });
      if (!result.success) {
        result.errors.forEach((message) => {
          showNotification(STRINGS.ERROR, message, NOTIFICATION_TYPES.ERROR);
        });
        return;
      }
      router.push(ROUTES.VERIFY);
    });
  };

  // Shared by every text field so they all use the roomy 16px scale
  const fieldProps = {
    required: true,
    disabled: isPending,
    fieldClassName: styles.field,
    inputClassName: styles.input,
  };

  return (
    <div data-testid="CreateAccountFormTest" className={styles.createAccountForm}>
      <header className={styles.header}>
        <Heading2 tag="h1" className={styles.title}>
          {STRINGS.CREATE_ACCOUNT_HEADING}
        </Heading2>
        <BodyLg className={styles.description}>{STRINGS.CREATE_ACCOUNT_DESCRIPTION}</BodyLg>
      </header>

      <form
        className={styles.form}
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        aria-busy={isPending}
      >
        <InputField
          {...register('agencyName')}
          {...fieldProps}
          label={STRINGS.AGENCY_NAME}
          autoComplete="organization"
          placeholder={STRINGS.AGENCY_NAME_PLACEHOLDER}
          error={errors.agencyName?.message}
        />

        <InputField
          {...register('fullName')}
          {...fieldProps}
          label={STRINGS.CONTACT_PERSON_NAME}
          autoComplete="name"
          placeholder={STRINGS.FULL_NAME_PLACEHOLDER}
          error={errors.fullName?.message}
        />

        <div className={styles.row}>
          <InputField
            {...register('email')}
            {...fieldProps}
            label={STRINGS.BUSINESS_EMAIL}
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder={STRINGS.ENTER_EMAIL}
            error={errors.email?.message}
          />

          <MobileNumberInput
            {...register('mobileNumber')}
            {...fieldProps}
            label={STRINGS.MOBILE_NUMBER}
            dialCode={DIAL_CODE}
            dialCodeClassName={styles.input}
            maxLength={MOBILE_NUMBER_LENGTH}
            error={errors.mobileNumber?.message}
          />
        </div>

        {/* Indian addresses run long, so they get a few lines rather than one scrolling field */}
        <TextArea
          {...register('address')}
          label={STRINGS.ADDRESS}
          required
          disabled={isPending}
          rows={3}
          maxLength={200}
          autoComplete="street-address"
          placeholder={STRINGS.ADDRESS_PLACEHOLDER}
          textAreaClassName={styles.textarea}
          error={errors.address?.message}
        />

        <div className={styles.row}>
          <Controller
            name="state"
            control={control}
            render={({ field: { value, onChange, name } }) => (
              <Dropdown
                name={name}
                label={STRINGS.STATE}
                required
                options={stateOptions}
                searchable
                value={value || null}
                onChange={(picked) => {
                  onChange(picked);
                  if (picked !== value) onStateChange(picked);
                }}
                placeholder={STRINGS.SELECT_STATE}
                error={errors.state?.message}
                disabled={isPending}
                className={styles.dropdown}
                fieldClassName={styles.field}
              />
            )}
          />

          <Controller
            name="district"
            control={control}
            render={({ field: { value, onChange, name } }) => (
              <Dropdown
                name={name}
                label={STRINGS.DISTRICT}
                required
                options={districtOptions}
                searchable
                value={value || null}
                onChange={onChange}
                placeholder={stateId ? STRINGS.SELECT_DISTRICT : STRINGS.SELECT_STATE_FIRST}
                isLoading={isLoadingDistricts}
                error={errors.district?.message ?? districtsError}
                disabled={isPending || !stateId}
                className={styles.dropdown}
                fieldClassName={styles.field}
              />
            )}
          />
        </div>

        <div className={styles.row}>
          <InputField
            {...register('city')}
            {...fieldProps}
            label={STRINGS.CITY}
            maxLength={50}
            autoComplete="address-level2"
            placeholder={STRINGS.CITY_PLACEHOLDER}
            error={errors.city?.message}
          />

          <InputField
            {...register('pincode')}
            {...fieldProps}
            label={STRINGS.PIN_CODE}
            inputMode="numeric"
            maxLength={6}
            autoComplete="postal-code"
            error={errors.pincode?.message}
          />
        </div>

        <div className={styles.row}>
          <InputField
            {...register('pan')}
            {...fieldProps}
            inputClassName={clsx(styles.input, styles.uppercase)}
            label={STRINGS.PAN}
            maxLength={10}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            placeholder={STRINGS.PAN_PLACEHOLDER}
            error={errors.pan?.message}
          />

          <InputField
            {...register('panName')}
            {...fieldProps}
            label={STRINGS.PAN_NAME}
            maxLength={100}
            autoComplete="off"
            placeholder={STRINGS.PAN_NAME_PLACEHOLDER}
            error={errors.panName?.message}
          />
        </div>

        <InputField
          {...register('gstin')}
          {...fieldProps}
          required={false}
          inputClassName={clsx(styles.input, styles.uppercase)}
          label={STRINGS.GSTIN}
          maxLength={15}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder={STRINGS.GSTIN_PLACEHOLDER}
          helperText={STRINGS.GSTIN_HINT}
          error={errors.gstin?.message}
        />

        <div className={styles.row}>
          <InputField
            {...register('password')}
            {...fieldProps}
            label={STRINGS.PASSWORD}
            type="password"
            autoComplete="new-password"
            helperText={STRINGS.PASSWORD_HINT}
            error={errors.password?.message}
          />

          <InputField
            {...register('confirmPassword')}
            {...fieldProps}
            label={STRINGS.CONFIRM_PASSWORD}
            type="password"
            autoComplete="new-password"
            error={errors.confirmPassword?.message}
          />
        </div>

        <Controller
          name="termStatus"
          control={control}
          render={({ field: { value, onChange, onBlur, name, ref } }) => (
            <CheckBox
              ref={ref}
              name={name}
              required
              label={
                <>
                  {STRINGS.I_AGREE_TO_THE}{' '}
                  <AppLink href={ROUTES.TERMS} className={styles.link}>
                    {STRINGS.TERMS_OF_SERVICE}
                  </AppLink>{' '}
                  {STRINGS.AND}{' '}
                  <AppLink href={ROUTES.PRIVACY} className={styles.link}>
                    {STRINGS.PRIVACY_POLICY}
                  </AppLink>
                </>
              }
              labelClassName={styles.checkboxLabel}
              checked={!!value}
              onChange={onChange}
              onBlur={onBlur}
              error={errors.termStatus?.message}
              disabled={isPending}
            />
          )}
        />

        <Button type="submit" loading={isPending} className={styles.submit}>
          {STRINGS.CREATE_ACCOUNT}
        </Button>
      </form>

      <Body className={styles.footer}>
        {STRINGS.ALREADY_REGISTERED}{' '}
        <AppLink href={ROUTES.LOGIN} className={styles.link}>
          {STRINGS.SIGN_IN}
        </AppLink>
      </Body>
    </div>
  );
}
