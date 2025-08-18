import { getVehicle, searchVehicles } from '@/api/cars';
import { useCurrentUser } from '@/api/hooks/userHooks';
import { getUsersByParentId, UserModel } from '@/api/user';
import { CalendarIcon } from '@/assets/svg';
import { KeenIcon, TimePicker } from '@/components';
import { CarPlate } from '@/pages/dashboards/blocks/CarPlate';
import FormRadioButton from '@/pages/vehicle/add-vehicle/components/FormRadioButton';
import { Skeleton } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { ErrorMessage, Field, FieldProps, useField, useFormikContext } from 'formik';
import React, { useEffect, useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { AutoSizer, List } from 'react-virtualized';
import {
  AdditionalServicesSection,
  InsuranceSection,
  TotalPriceComponent
} from '../../blocks/AdditionalServices';
import { AddReservationPageProps } from '../AddReservationPage';
import { CustomerSearch } from './CustomerSearch';
import { VehicleSearch } from './VehicleSearch';
import { ReservationDetails } from '@/api/reservations';

const RentalInfo = (props: AddReservationPageProps) => {
  const { reservation: _reservation, isEditMode = false } = props;

  const form = useFormikContext();

  return (
    <>
      <div className="card-header" id="general_settings">
        <h3 className="card-title">
          <FormattedMessage id="RESERVATION.ADD.RENTAL_INFO.TITLE" />
        </h3>
      </div>
      <div className="card-body grid gap-5">
        <TypeOfRentRadio />
        <FormEffectsHandler />
        <VehiclePriceEffectHandler />
        <CustomerSearch idFieldName="customerId" place="bottom" required={true} />

        {/* pickup and drop-off */}
        <div className="grid lg:grid-cols-2 gap-5">
          <div className="grid gap-2.5">
            <label className="form-label">
              <FormattedMessage id="RESERVATION.ADD.PICKUP_DATE" />
            </label>
            <div
              className="input"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                (e.currentTarget.children[0] as HTMLInputElement).showPicker();
              }}
            >
              <Field name="pickUpDate">
                {({ field, form }: FieldProps) => (
                  <input
                    {...field}
                    type="date"
                    className="appearance-none [&::-webkit-calendar-picker-indicator]:hidden"
                    placeholder="DD/MM/YYYY"
                    onChange={(e) => {
                      form.setFieldValue('pickUpDate', e.target.value);

                      // Calculate dropoff date for MONTHLY/YEARLY when pickup date changes
                      const typeOfRent = form.values.typeOfRent;
                      const numberOfDays = form.values.numberOfDays;

                      if (
                        (typeOfRent === 'MONTHLY' || typeOfRent === 'YEARLY') &&
                        numberOfDays &&
                        e.target.value
                      ) {
                        const pickup = new Date(e.target.value);

                        if (typeOfRent === 'MONTHLY') {
                          const totalDays = numberOfDays * 30;
                          pickup.setDate(pickup.getDate() + totalDays);
                        } else if (typeOfRent === 'YEARLY') {
                          pickup.setFullYear(pickup.getFullYear() + numberOfDays);
                        }

                        form.setFieldValue('dropOffDate', pickup.toISOString().split('T')[0]);
                      }

                      // Calculate numberOfDays for DAILY when pickup date changes
                      if (typeOfRent === 'DAILY' && form.values.dropOffDate && e.target.value) {
                        const pickup = new Date(e.target.value);
                        const dropoff = new Date(form.values.dropOffDate);
                        const diffTime = Math.abs(dropoff.getTime() - pickup.getTime());
                        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                        form.setFieldValue('numberOfDays', diffDays > 0 ? diffDays : 1);
                      }
                    }}
                  />
                )}
              </Field>
              <CalendarIcon />
            </div>
          </div>
          <div className="grid gap-2.5">
            <label className="form-label">
              <FormattedMessage id="RESERVATION.ADD.PICKUP_TIME" />
            </label>
            <Field name="pickUpTime">
              {({ field, form }: FieldProps) => (
                <TimePicker
                  value={field.value || ''}
                  onChange={(value) => form.setFieldValue(field.name, value)}
                  className="input"
                />
              )}
            </Field>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-5">
          <Field name="typeOfRent">
            {({ field: typeOfRentField }: FieldProps) => {
              const typeOfRent = typeOfRentField.value;
              const isDaily = typeOfRent === 'DAILY';

              return (
                <div className="grid gap-2.5">
                  <label className="form-label">
                    <FormattedMessage id="RESERVATION.ADD.DROPOFF_DATE" />
                  </label>
                  <div
                    className={`input ${!isDaily ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                    onClick={(e) => {
                      if (isDaily) {
                        e.preventDefault();
                        e.stopPropagation();
                        (e.currentTarget.children[0] as HTMLInputElement).showPicker();
                      }
                    }}
                  >
                    <Field name="dropOffDate">
                      {({ field, form }: FieldProps) => (
                        <input
                          {...field}
                          type="date"
                          className="appearance-none [&::-webkit-calendar-picker-indicator]:hidden"
                          placeholder="DD/MM/YYYY"
                          disabled={!isDaily}
                          onChange={(e) => {
                            form.setFieldValue('dropOffDate', e.target.value);

                            // Calculate numberOfDays for DAILY when dropoff date changes
                            if (isDaily && form.values.pickUpDate && e.target.value) {
                              const pickup = new Date(form.values.pickUpDate);
                              const dropoff = new Date(e.target.value);
                              const diffTime = Math.abs(dropoff.getTime() - pickup.getTime());
                              const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                              form.setFieldValue('numberOfDays', diffDays > 0 ? diffDays : 1);
                            }
                          }}
                        />
                      )}
                    </Field>
                    <CalendarIcon />
                  </div>
                </div>
              );
            }}
          </Field>
          <div className="grid gap-2.5">
            <label className="form-label">
              <FormattedMessage id="RESERVATION.ADD.DROPOFF_TIME" />
            </label>
            <Field name="dropOffTime">
              {({ field, form }: FieldProps) => (
                <TimePicker
                  value={field.value || ''}
                  onChange={(value) => form.setFieldValue(field.name, value)}
                  className="input"
                />
              )}
            </Field>
          </div>
        </div>

        {/* number of periods - full width row */}
        <NumberOfPeriodsField />

        {/* vehicle selection - conditional layout */}
        <VehicleSelectionSection />

        {/* daily rate field */}
        <DailyRateField />

        {/* discount field */}
        <DiscountField />

        {/* pickup and dropoff users */}
        <div className="grid lg:grid-cols-2 gap-5">
          <div className="grid gap-2.5">
            <label className="form-label">
              <FormattedMessage
                id="RESERVATION.ADD.PICKUP_USER.TITLE"
                defaultMessage="Pickup User"
              />
            </label>
            <PickupUserSection />
          </div>
          <div className="grid gap-2.5">
            <label className="form-label">
              <FormattedMessage
                id="RESERVATION.ADD.DROPOFF_USER.TITLE"
                defaultMessage="Dropoff User"
              />
            </label>
            <DropoffUserSection />
          </div>
        </div>

        {/* pickup and dropoff locations */}
        <div className="grid lg:grid-cols-2 gap-5">
          <div className="grid gap-5">
            <PickUpAddressField />
          </div>
          <div className="grid gap-5">
            <DropOffAddressField />
          </div>
        </div>
        {isEditMode && (
          <>
            {/* Pickup Fields Section */}
            <PickupFieldsSection />

            {/* Dropoff Fields Section */}
            <DropoffFieldsSection reservation={_reservation} />
          </>
        )}

        {/* insurance and additional services */}
        <InsuranceSection />
        <AdditionalServicesSection />

        {/* Total Price Component */}
        <TotalPriceComponent form={form} />
      </div>
    </>
  );
};

const FormEffectsHandler = () => {
  const { values, setFieldValue } = useFormikContext<any>();

  React.useEffect(() => {
    const typeOfRent = values.typeOfRent;
    const numberOfDays = values.numberOfDays;
    const pickupDate = values.pickUpDate;

    if ((typeOfRent === 'MONTHLY' || typeOfRent === 'YEARLY') && numberOfDays && pickupDate) {
      const pickup = new Date(pickupDate);

      if (typeOfRent === 'MONTHLY') {
        const totalDays = numberOfDays * 30;
        pickup.setDate(pickup.getDate() + totalDays);
      } else if (typeOfRent === 'YEARLY') {
        pickup.setFullYear(pickup.getFullYear() + numberOfDays);
      }

      const newDropoffDate = pickup.toISOString().split('T')[0];
      if (newDropoffDate !== values.dropOffDate) {
        setFieldValue('dropOffDate', newDropoffDate);
      }
    }
  }, [
    values.typeOfRent,
    values.numberOfDays,
    values.pickUpDate,
    setFieldValue,
    values.dropOffDate
  ]);

  return null;
};

const VehiclePriceEffectHandler = () => {
  const { values, setFieldValue } = useFormikContext<any>();

  // Get vehicle data to access pricing
  const { data: vehiclesData } = useQuery({
    queryKey: ['search-vehicles', '', values.pickUpDate, values.dropOffDate],
    queryFn: () =>
      searchVehicles({
        page: 0,
        offset: 0,
        size: 50,
        search: '',
        pickUpDate: values.pickUpDate,
        dropOffDate: values.dropOffDate
      }),
    enabled: Boolean(values.pickUpDate && values.dropOffDate)
  });

  React.useEffect(() => {
    const availableVehicles = vehiclesData?.data || [];
    const selectedVehicle = availableVehicles.find(
      (vehicle) => vehicle.vehicleId === values.vehicleId
    );

    if (selectedVehicle && values.typeOfRent) {
      let minPrice: number | undefined;
      let allowedMileage: number | undefined;
      let extraMileagePrice: number | undefined;

      // Get values based on rental type
      if (values.typeOfRent === 'DAILY') {
        minPrice = selectedVehicle.dailyMinimumPrice ?? undefined;
        allowedMileage = selectedVehicle.dailyKilometers ?? undefined;
        extraMileagePrice = selectedVehicle.dailyExtraKilometersPrice ?? undefined;
      } else if (values.typeOfRent === 'MONTHLY') {
        minPrice = selectedVehicle.monthlyMinimumPrice ?? undefined;
        allowedMileage = selectedVehicle.monthlyKilometers ?? undefined;
        extraMileagePrice = selectedVehicle.monthlyExtraKilometersPrice ?? undefined;
      } else if (values.typeOfRent === 'YEARLY') {
        minPrice = selectedVehicle.yearlyMinimumPrice ?? undefined;
        allowedMileage = selectedVehicle.yearlyKilometers ?? undefined;
        extraMileagePrice = selectedVehicle.yearlyExtraKilometersPrice ?? undefined;
      }

      // Set daily rate to minimum price if not already set or if it's zero
      if (minPrice && (!values.dailyRate || values.dailyRate === 0)) {
        setFieldValue('dailyRate', minPrice);
      }

      // Set mileage values
      if (allowedMileage !== undefined) {
        setFieldValue('dailyAllowedMileage', allowedMileage);
      }

      if (extraMileagePrice !== undefined) {
        setFieldValue('additionalMileageRate', extraMileagePrice);
      }
    }
    // we do NOT wanna re-run on values.dailyRate change, as that would cause the user to not be able to reset the field and type whatever they want.
    // with current behaviour, onBlur will set the daily rate to the minimum price if it was not set or was zero.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values.vehicleId, values.typeOfRent, vehiclesData, setFieldValue]);

  return null;
};

const TypeOfRentRadio = () => {
  const intl = useIntl();

  const rentOptions = [
    {
      value: 'DAILY',
      label: intl.formatMessage({ id: 'RESERVATION.ADD.RENTAL_INFO.TYPE_OF_RENT.DAILY' })
    },
    {
      value: 'MONTHLY',
      label: intl.formatMessage({ id: 'RESERVATION.ADD.RENTAL_INFO.TYPE_OF_RENT.MONTHLY' })
    },
    {
      value: 'YEARLY',
      label: intl.formatMessage({ id: 'RESERVATION.ADD.RENTAL_INFO.TYPE_OF_RENT.YEARLY' })
    }
  ];

  return (
    <div className="grid gap-2.5">
      <label className="form-label">
        <FormattedMessage id="RESERVATION.ADD.RENTAL_INFO.TYPE_OF_RENT" />
      </label>
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-col-6 gap-4 w-full">
        {rentOptions.map((option) => (
          <FormRadioButton
            key={option.value}
            name="typeOfRent"
            value={option.value}
            label={option.label}
          />
        ))}
      </div>
    </div>
  );
};

const PickUpAddressField = () => {
  const intl = useIntl();

  return (
    <div className="grid gap-2.5">
      <label className="form-label">
        <FormattedMessage
          id="RESERVATION.ADD.PICKUP_ADDRESS.TITLE"
          defaultMessage="Pickup Address"
        />
      </label>
      <Field
        type="text"
        name="pickUpFullAddress"
        className="input"
        placeholder={intl.formatMessage({
          id: 'RESERVATION.ADD.PICKUP_ADDRESS.PLACEHOLDER',
          defaultMessage: 'Enter pickup address'
        })}
      />
    </div>
  );
};

const DropOffAddressField = () => {
  const intl = useIntl();

  return (
    <div className="grid gap-2.5">
      <label className="form-label">
        <FormattedMessage
          id="RESERVATION.ADD.DROPOFF_ADDRESS.TITLE"
          defaultMessage="Dropoff Address"
        />
      </label>
      <Field
        type="text"
        name="dropOffFullAddress"
        className="input"
        placeholder={intl.formatMessage({
          id: 'RESERVATION.ADD.DROPOFF_ADDRESS.PLACEHOLDER',
          defaultMessage: 'Enter dropoff address'
        })}
      />
    </div>
  );
};

const PickupUserSection = () => {
  const { formatMessage } = useIntl();
  const [field] = useField('pickUpUserId');
  const { setFieldValue } = useFormikContext();
  const { data: currentUser } = useCurrentUser();

  const [shownUsers, setShownUsers] = useState<UserModel[]>([]);
  const [focused, setFocused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [privateSearch, setPrivateSearch] = useState('');

  // Determine the parent ID to use for the user picker
  const parentUserId = currentUser?.parentId || currentUser?.id || null;

  useEffect(() => {
    if (field.value) {
      setPrivateSearch(shownUsers.find((x: UserModel) => x.id === field.value)?.name || '');
    }
  }, [field.value, shownUsers]);

  const { data: users } = useQuery({
    queryKey: ['users-by-parent', parentUserId, privateSearch],
    queryFn: async () => [
      ...(await getUsersByParentId({ start: 0, end: 10, search: privateSearch }, parentUserId))
        .data,
      ...(currentUser && currentUser.id === parentUserId ? [currentUser] : [])
    ],
    enabled: Boolean(parentUserId)
  });

  useEffect(() => {
    const usrs = users || [];
    if (privateSearch) {
      const filtered = usrs.filter((user: UserModel) =>
        user.name?.toLowerCase().includes(privateSearch.toLowerCase())
      );
      setShownUsers(filtered);
    } else {
      setShownUsers(usrs);
    }
  }, [privateSearch, users]);

  return (
    <div className="input shrink-0 relative">
      <Field type="text" name="pickUpUserId" hidden />
      <input
        type="text"
        placeholder={formatMessage({
          id: 'USER.SEARCH.PLACEHOLDER',
          defaultMessage: 'Search users...'
        })}
        value={privateSearch}
        onChange={(e) => setPrivateSearch(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />
      <button
        className="btn btn-icon"
        type="button"
        onClick={() => {
          setFieldValue('pickUpUserId', '');
          setPrivateSearch('');
        }}
      >
        <KeenIcon icon="cross" />
      </button>
      {(focused || hovered) && (
        <div
          className="absolute top-[calc(100%+4px)] px-2 left-0 w-full max-h-96 card dark:border-gray-200 mt-1 z-50"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
          {!users ? (
            <div className="p-2">
              <FormattedMessage id="COMMON.LOADING" />
            </div>
          ) : (
            <AutoSizer disableHeight>
              {({ width }) => (
                <List
                  className="scrollable-y !overflow-x-hidden"
                  height={384}
                  width={width}
                  rowCount={shownUsers.length}
                  rowHeight={44}
                  rowRenderer={({ key, index, style }) => {
                    const user = shownUsers[index];

                    if (!user) {
                      return <Skeleton key={key} style={style} />;
                    }

                    return (
                      <div key={key} style={style}>
                        <div
                          key={user.id}
                          className="p-2 hover:bg-gray-100 flex justify-between items-center gap-2 cursor-pointer"
                          onClick={() => {
                            setFieldValue('pickUpUserId', user.id);
                            setPrivateSearch(user.name);
                            setHovered(false);
                          }}
                        >
                          <span className="font-monospace">{user.name}</span>
                        </div>
                      </div>
                    );
                  }}
                />
              )}
            </AutoSizer>
          )}
        </div>
      )}
      <input type="hidden" {...field} />
    </div>
  );
};

const DropoffUserSection = () => {
  const { formatMessage } = useIntl();
  const [field] = useField('dropOffUserId');
  const { setFieldValue } = useFormikContext();
  const { data: currentUser } = useCurrentUser();

  const [shownUsers, setShownUsers] = useState<UserModel[]>([]);
  const [focused, setFocused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [privateSearch, setPrivateSearch] = useState('');

  // Determine the parent ID to use for the user picker
  const parentUserId = currentUser?.parentId || currentUser?.id || null;

  useEffect(() => {
    if (field.value) {
      setPrivateSearch(shownUsers.find((x: UserModel) => x.id === field.value)?.name || '');
    }
  }, [field.value, shownUsers]);

  const { data: users } = useQuery({
    queryKey: ['users-by-parent', parentUserId, privateSearch],
    queryFn: async () => [
      ...(await getUsersByParentId({ start: 0, end: 10, search: privateSearch }, parentUserId))
        .data,
      ...(currentUser && currentUser.id === parentUserId ? [currentUser] : [])
    ],
    enabled: Boolean(parentUserId)
  });

  useEffect(() => {
    const usrs = users || [];
    if (privateSearch) {
      const filtered = usrs.filter((user: UserModel) =>
        user.name?.toLowerCase().includes(privateSearch.toLowerCase())
      );
      setShownUsers(filtered);
    } else {
      setShownUsers(usrs);
    }
  }, [privateSearch, users]);

  return (
    <div className="input shrink-0 relative">
      <Field type="text" name="dropOffUserId" hidden />
      <input
        type="text"
        placeholder={formatMessage({
          id: 'USER.SEARCH.PLACEHOLDER',
          defaultMessage: 'Search users...'
        })}
        value={privateSearch}
        onChange={(e) => setPrivateSearch(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />
      <button
        className="btn btn-icon"
        type="button"
        onClick={() => {
          setFieldValue('dropOffUserId', '');
          setPrivateSearch('');
        }}
      >
        <KeenIcon icon="cross" />
      </button>
      {(focused || hovered) && (
        <div
          className="absolute top-[calc(100%+4px)] px-2 left-0 w-full max-h-96 card dark:border-gray-200 mt-1 z-50"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
          {!users ? (
            <div className="p-2">
              <FormattedMessage id="COMMON.LOADING" />
            </div>
          ) : (
            <AutoSizer disableHeight>
              {({ width }) => (
                <List
                  className="scrollable-y !overflow-x-hidden"
                  height={384}
                  width={width}
                  rowCount={shownUsers.length}
                  rowHeight={44}
                  rowRenderer={({ key, index, style }) => {
                    const user = shownUsers[index];

                    if (!user) {
                      return <Skeleton key={key} style={style} />;
                    }

                    return (
                      <div key={key} style={style}>
                        <div
                          key={user.id}
                          className="p-2 hover:bg-gray-100 flex justify-between items-center gap-2 cursor-pointer"
                          onClick={() => {
                            setFieldValue('dropOffUserId', user.id);
                            setPrivateSearch(user.name);
                            setHovered(false);
                          }}
                        >
                          <span className="font-monospace">{user.name}</span>
                        </div>
                      </div>
                    );
                  }}
                />
              )}
            </AutoSizer>
          )}
        </div>
      )}
      <input type="hidden" {...field} />
    </div>
  );
};

const NumberOfPeriodsField = () => {
  const intl = useIntl();

  return (
    <Field name="typeOfRent">
      {({ field: typeOfRentField }: FieldProps) => {
        const typeOfRent = typeOfRentField.value;
        let periodLabel = 'periods';

        if (typeOfRent === 'DAILY') {
          periodLabel = intl.formatMessage(
            { id: 'RESERVATION.ADD.RENTAL_INFO.NUMBER_OF_DAYS' },
            { defaultMessage: 'days' }
          );
        } else if (typeOfRent === 'MONTHLY') {
          periodLabel = intl.formatMessage(
            { id: 'RESERVATION.ADD.RENTAL_INFO.NUMBER_OF_MONTHS' },
            { defaultMessage: 'months' }
          );
        } else if (typeOfRent === 'YEARLY') {
          periodLabel = intl.formatMessage(
            { id: 'RESERVATION.ADD.RENTAL_INFO.NUMBER_OF_YEARS' },
            { defaultMessage: 'years' }
          );
        }

        return (
          <div className="grid gap-2.5">
            <label className="form-label">
              <FormattedMessage
                id="RESERVATION.ADD.RENTAL_INFO.NUMBER_OF_PERIODS"
                values={{ period: periodLabel }}
                defaultMessage={`Number of ${periodLabel}`}
              />
            </label>
            <div className="flex items-center gap-2">
              <Field name="numberOfDays">
                {({ field, form }: FieldProps) => {
                  const isDaily = typeOfRent === 'DAILY';

                  // Calculate numberOfDays for DAILY based on pickup and dropoff dates
                  const calculateDaysFromDates = () => {
                    const pickupDate = form.values.pickUpDate;
                    const dropoffDate = form.values.dropOffDate;

                    if (pickupDate && dropoffDate) {
                      const pickup = new Date(pickupDate);
                      const dropoff = new Date(dropoffDate);
                      const diffTime = Math.abs(dropoff.getTime() - pickup.getTime());
                      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                      return diffDays > 0 ? diffDays : 1;
                    }
                    return 1;
                  };

                  // Calculate dropoff date for MONTHLY and YEARLY
                  const calculateDropoffDate = (numberOfDays: number) => {
                    const pickupDate = form.values.pickUpDate;
                    if (!pickupDate) return '';

                    const pickup = new Date(pickupDate);

                    if (typeOfRent === 'MONTHLY') {
                      // Each month equals 30 days
                      const totalDays = numberOfDays * 30;
                      pickup.setDate(pickup.getDate() + totalDays);
                    } else if (typeOfRent === 'YEARLY') {
                      // Add years
                      pickup.setFullYear(pickup.getFullYear() + numberOfDays);
                    }

                    return pickup.toISOString().split('T')[0];
                  };

                  // For daily rental, calculate automatically from dates
                  let displayValue = field.value || '';
                  if (isDaily) {
                    displayValue = calculateDaysFromDates().toString();
                  }

                  return (
                    <input
                      type="number"
                      className={`input flex-1 ${isDaily ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                      min="1"
                      placeholder="Enter number"
                      disabled={isDaily}
                      value={displayValue}
                      onChange={(e) => {
                        const value = parseInt(e.target.value) || 1;
                        form.setFieldValue('numberOfDays', value);

                        // Auto-calculate dropoff date for MONTHLY/YEARLY
                        if (!isDaily && form.values.pickUpDate) {
                          const calculatedDropoff = calculateDropoffDate(value);
                          form.setFieldValue('dropOffDate', calculatedDropoff);
                        }
                      }}
                    />
                  );
                }}
              </Field>
              <span className="text-gray-600 font-medium min-w-fit">
                {typeOfRent === 'DAILY' && 'Days'}
                {typeOfRent === 'MONTHLY' && 'Months'}
                {typeOfRent === 'YEARLY' && 'Years'}
                {!typeOfRent && 'Period'}
              </span>
            </div>
          </div>
        );
      }}
    </Field>
  );
};

const DailyRateField = () => {
  const intl = useIntl();
  const { values } = useFormikContext<any>();

  // Get vehicle data to access pricing and vehicle details
  const { data: vehiclesData } = useQuery({
    queryKey: ['search-vehicles', '', values.pickUpDate, values.dropOffDate],
    queryFn: () =>
      searchVehicles({
        page: 0,
        offset: 0,
        size: 50,
        search: '',
        pickUpDate: values.pickUpDate,
        dropOffDate: values.dropOffDate
      }),
    enabled: Boolean(values.pickUpDate && values.dropOffDate)
  });

  const availableVehicles = vehiclesData?.data || [];
  const selectedVehicle = availableVehicles.find(
    (vehicle) => vehicle.vehicleId === values.vehicleId
  );

  return (
    <Field name="typeOfRent">
      {({ field: typeOfRentField }: FieldProps) => {
        const typeOfRent = typeOfRentField.value;

        const dailyLabel =
          typeOfRent === 'DAILY'
            ? intl.formatMessage(
                { id: 'RESERVATION.ADD.RENTAL_INFO.DAILY' },
                { defaultMessage: 'Daily Rate' }
              )
            : typeOfRent === 'MONTHLY'
              ? intl.formatMessage(
                  { id: 'RESERVATION.ADD.RENTAL_INFO.MONTHLY' },
                  { defaultMessage: 'Monthly Rate' }
                )
              : intl.formatMessage(
                  { id: 'RESERVATION.ADD.RENTAL_INFO.YEARLY' },
                  { defaultMessage: 'Yearly Rate' }
                );

        const rateLabel = intl.formatMessage(
          {
            id: `RESERVATION.ADD.RENTAL_INFO.DAILY_RATE`,
            defaultMessage: 'Daily Rate'
          },
          { period: dailyLabel }
        );

        const placeholder = intl.formatMessage(
          {
            id: 'RESERVATION.ADD.RENTAL_INFO.DAILY_RATE.PLACEHOLDER',
            defaultMessage: 'Enter rate'
          },
          {
            period: dailyLabel
          }
        );

        // Get pricing info based on rental type
        let minPrice: number | undefined, maxPrice: number | undefined;
        if (selectedVehicle) {
          if (typeOfRent === 'DAILY') {
            minPrice = selectedVehicle.dailyMinimumPrice ?? undefined;
            maxPrice = selectedVehicle.dailyMaximumPrice ?? undefined;
          } else if (typeOfRent === 'MONTHLY') {
            minPrice = selectedVehicle.monthlyMinimumPrice ?? undefined;
            maxPrice = selectedVehicle.monthlyMaximumPrice ?? undefined;
          } else if (typeOfRent === 'YEARLY') {
            minPrice = selectedVehicle.yearlyMinimumPrice ?? undefined;
            maxPrice = selectedVehicle.yearlyMaximumPrice ?? undefined;
          }
        }

        return (
          <div className="grid gap-2.5">
            <label className="form-label">{rateLabel}</label>

            <Field name="dailyRate">
              {({ field, form }: FieldProps) => (
                <div>
                  <input
                    type="number"
                    className="input"
                    min={minPrice || 0}
                    max={maxPrice || undefined}
                    step="0.01"
                    placeholder={placeholder}
                    value={field.value || ''}
                    onChange={(e) => {
                      const value = parseFloat(e.target.value);
                      form.setFieldValue('dailyRate', value);
                    }}
                    onBlur={(e) => {
                      const value = parseFloat(e.target.value);
                      // If field is empty or NaN, set to minimum price
                      if (!value || isNaN(value)) {
                        if (minPrice) {
                          form.setFieldValue('dailyRate', minPrice);
                        }
                        return;
                      }
                      // Enforce minimum price validation
                      if (minPrice && value < minPrice) {
                        form.setFieldValue('dailyRate', minPrice);
                      }
                      // Enforce maximum price validation
                      if (maxPrice && value > maxPrice) {
                        form.setFieldValue('dailyRate', maxPrice);
                      }
                    }}
                  />
                  {/* Show min/max price as small text below input */}
                  {selectedVehicle && (minPrice || maxPrice) && (
                    <div className="text-xs text-gray-500 mt-1">
                      {minPrice && maxPrice ? (
                        <>
                          <FormattedMessage id="RESERVATION.ADD.RENTAL_INFO.PRICE_RANGE.MIN" />
                          {': '}
                          {minPrice}
                          {' • '}
                          <FormattedMessage id="RESERVATION.ADD.RENTAL_INFO.PRICE_RANGE.MAX" />
                          {': '}
                          {maxPrice}
                        </>
                      ) : (
                        <>
                          <FormattedMessage id="RESERVATION.ADD.RENTAL_INFO.PRICE_RANGE.PRICE" />
                          {': '}
                          {minPrice || maxPrice}
                        </>
                      )}
                    </div>
                  )}
                </div>
              )}
            </Field>
          </div>
        );
      }}
    </Field>
  );
};

const DiscountField = () => {
  const intl = useIntl();

  return (
    <div className="grid gap-2.5">
      <label className="form-label">
        <FormattedMessage id="RESERVATION.ADD.RENTAL_INFO.DISCOUNT" defaultMessage="Discount" />
      </label>
      <Field name="discount">
        {({ field, form }: FieldProps) => (
          <input
            type="number"
            className="input"
            min="0"
            step="0.01"
            placeholder={intl.formatMessage({
              id: 'RESERVATION.ADD.RENTAL_INFO.DISCOUNT.PLACEHOLDER',
              defaultMessage: 'Enter discount amount'
            })}
            value={field.value || ''}
            onChange={(e) => {
              const value = parseFloat(e.target.value);
              form.setFieldValue('discount', isNaN(value) ? 0 : value);
            }}
          />
        )}
      </Field>
    </div>
  );
};

const VehicleSelectionSection = () => {
  const { values } = useFormikContext<any>();
  const hasPreselectedVehicle = Boolean(values.vehicleId);

  const { data: preselectedVehicle } = useQuery({
    queryKey: ['vehicle-details', values.vehicleId],
    queryFn: () => getVehicle(values.vehicleId),
    enabled: hasPreselectedVehicle
  });

  // Get vehicle data to show inline info
  const { data: vehiclesData } = useQuery({
    queryKey: ['search-vehicles', '', values.pickUpDate, values.dropOffDate],
    queryFn: () =>
      searchVehicles({
        page: 0,
        offset: 0,
        size: 50,
        search: '',
        pickUpDate: values.pickUpDate,
        dropOffDate: values.dropOffDate
      }),
    enabled: Boolean(values.pickUpDate && values.dropOffDate)
  });

  const availableVehicles = vehiclesData?.data || [];
  const selectedVehicle =
    availableVehicles.find((vehicle) => vehicle.vehicleId === values.vehicleId) ||
    preselectedVehicle;

  // Get pricing info based on rental type
  const typeOfRent = values.typeOfRent;
  let minPrice: number | undefined, maxPrice: number | undefined, kilometers: number | undefined;

  if (selectedVehicle) {
    if (typeOfRent === 'DAILY') {
      minPrice = selectedVehicle.dailyMinimumPrice ?? undefined;
      maxPrice = selectedVehicle.dailyMaximumPrice ?? undefined;
      kilometers = selectedVehicle.dailyKilometers ?? undefined;
    } else if (typeOfRent === 'MONTHLY') {
      minPrice = selectedVehicle.monthlyMinimumPrice ?? undefined;
      maxPrice = selectedVehicle.monthlyMaximumPrice ?? undefined;
      kilometers = selectedVehicle.monthlyKilometers ?? undefined;
    } else if (typeOfRent === 'YEARLY') {
      minPrice = selectedVehicle.yearlyMinimumPrice ?? undefined;
      maxPrice = selectedVehicle.yearlyMaximumPrice ?? undefined;
      kilometers = selectedVehicle.yearlyKilometers ?? undefined;
    }
  }

  return (
    <div className="grid gap-2.5">
      <label className="form-label">
        <FormattedMessage id="RESERVATION.ADD.VEHICLE.TITLE" defaultMessage="Vehicle" />
      </label>

      {/* Vehicle search - full width when no vehicle selected */}
      <div className={selectedVehicle ? 'grid lg:grid-cols-2 gap-3' : 'w-full'}>
        <VehicleSearch
          initialSelection={selectedVehicle}
          idFieldName="vehicleId"
          place="bottom"
          required={true}
        />

        {/* Inline vehicle info when selected */}
        {selectedVehicle && (
          <div className="flex items-center text-sm text-gray-600 lg:pl-2">
            <CarPlate plate={selectedVehicle.plate} className="flex-shrink-0" />
            {selectedVehicle.brand ||
              (selectedVehicle.model && (
                <>
                  <span className="mx-2">•</span>
                  <span>
                    {selectedVehicle.brand} {selectedVehicle.model}
                  </span>
                </>
              ))}
            {kilometers && (
              <>
                <span className="mx-2">•</span>
                <span>
                  {kilometers} <FormattedMessage id="VEHICLE.KILOMETERS" defaultMessage="KM" />
                </span>
              </>
            )}
            {(minPrice || maxPrice) && (
              <>
                <span className="mx-2">•</span>
                <span>
                  {minPrice && maxPrice ? `${minPrice}-${maxPrice}` : minPrice || maxPrice}
                </span>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
// Pickup Fields Component - only shown in edit mode
const PickupFieldsSection = () => {
  const intl = useIntl();

  return (
    <div className="grid gap-5">
      <div className="grid gap-5">
        {/* Mileage and Fuel Status */}
        <div className="grid lg:grid-cols-2 gap-5">
          <div className="grid gap-2.5">
            <label className="form-label">
              <FormattedMessage
                id="RESERVATION.PICKUP.MILEAGE"
                defaultMessage="Mileage at Pickup"
              />
            </label>
            <Field
              type="number"
              name="mileageAtPickup"
              className="input"
              placeholder={intl.formatMessage({
                id: 'RESERVATION.PICKUP.MILEAGE.PLACEHOLDER',
                defaultMessage: 'Enter mileage'
              })}
            />
            <ErrorMessage
              name="mileageAtPickup"
              component="div"
              className="text-red-500 text-sm mt-1"
            />
          </div>

          <div className="grid gap-2.5">
            <label className="form-label">
              <FormattedMessage
                id="RESERVATION.PICKUP.FUEL_STATUS"
                defaultMessage="Fuel Status at Pickup (%)"
              />
            </label>
            <Field
              type="number"
              name="fuelStatusAtPickup"
              className="input"
              min="0"
              max="100"
              placeholder={intl.formatMessage({
                id: 'RESERVATION.PICKUP.FUEL_STATUS.PLACEHOLDER',
                defaultMessage: 'Enter fuel percentage'
              })}
            />
            <ErrorMessage
              name="fuelStatusAtPickup"
              component="div"
              className="text-red-500 text-sm mt-1"
            />
          </div>
        </div>

        {/* Validation Checkboxes */}
        <div className="grid lg:grid-cols-2 gap-5">
          <div className="grid gap-2.5">
            <label className="form-label flex items-center">
              <Field name="passportValidity">
                {({ field, form }: FieldProps) => (
                  <div className="switch switch-sm">
                    <input
                      type="checkbox"
                      checked={field.value}
                      onChange={(e) => form.setFieldValue(field.name, e.target.checked)}
                    />
                  </div>
                )}
              </Field>
              <span className="ml-3">
                <FormattedMessage
                  id="RESERVATION.PICKUP.PASSPORT_VALIDITY"
                  defaultMessage="Passport Validity"
                />
              </span>
            </label>
          </div>
          <div className="grid gap-2.5">
            <label className="form-label flex items-center">
              <Field name="licenceValidity">
                {({ field, form }: FieldProps) => (
                  <div className="switch switch-sm">
                    <input
                      type="checkbox"
                      checked={field.value}
                      onChange={(e) => form.setFieldValue(field.name, e.target.checked)}
                    />
                  </div>
                )}
              </Field>
              <span className="ml-3">
                <FormattedMessage
                  id="RESERVATION.PICKUP.LICENCE_VALIDITY"
                  defaultMessage="Licence Validity"
                />
              </span>
            </label>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-5">
          <div className="grid gap-2.5">
            <label className="form-label flex items-center">
              <Field name="fillInContractDetails">
                {({ field, form }: FieldProps) => (
                  <div className="switch switch-sm">
                    <input
                      type="checkbox"
                      checked={field.value}
                      onChange={(e) => form.setFieldValue(field.name, e.target.checked)}
                    />
                  </div>
                )}
              </Field>
              <span className="ml-3">
                <FormattedMessage
                  id="RESERVATION.PICKUP.FILL_CONTRACT"
                  defaultMessage="Fill in Contract Details"
                />
              </span>
            </label>
          </div>
          <div className="grid gap-2.5">
            <label className="form-label flex items-center">
              <Field name="receivingRentalAmount">
                {({ field, form }: FieldProps) => (
                  <div className="switch switch-sm">
                    <input
                      type="checkbox"
                      checked={field.value}
                      onChange={(e) => form.setFieldValue(field.name, e.target.checked)}
                    />
                  </div>
                )}
              </Field>
              <span className="ml-3">
                <FormattedMessage
                  id="RESERVATION.PICKUP.RECEIVING_RENTAL_AMOUNT"
                  defaultMessage="Rental Amount Received"
                />
              </span>
            </label>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-5">
          <div className="grid gap-2.5">
            <label className="form-label flex items-center">
              <Field name="deliveryOfContractToClient">
                {({ field, form }: FieldProps) => (
                  <div className="switch switch-sm">
                    <input
                      type="checkbox"
                      checked={field.value}
                      onChange={(e) => form.setFieldValue(field.name, e.target.checked)}
                    />
                  </div>
                )}
              </Field>
              <span className="ml-3">
                <FormattedMessage
                  id="RESERVATION.PICKUP.DELIVERY_CONTRACT"
                  defaultMessage="Contract Delivered to Client"
                />
              </span>
            </label>
          </div>
          <div className="grid gap-2.5">
            <label className="form-label flex items-center">
              <Field name="availabilityOfADriver">
                {({ field, form }: FieldProps) => (
                  <div className="switch switch-sm">
                    <input
                      type="checkbox"
                      checked={field.value}
                      onChange={(e) => form.setFieldValue(field.name, e.target.checked)}
                    />
                  </div>
                )}
              </Field>
              <span className="ml-3">
                <FormattedMessage
                  id="RESERVATION.PICKUP.AVAILABILITY_DRIVER"
                  defaultMessage="Driver is Available"
                />
              </span>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
};

// Dropoff Fields Component - only shown in edit mode
const DropoffFieldsSection = ({ reservation }: { reservation: ReservationDetails }) => {
  const intl = useIntl();
  const { values } = useFormikContext<any>();

  interface ReservationData {
    mileageAtPickup: number;
    mileageAtDropOff: number;
    dailyAllowedMileage: number;
    numberOfDays: number;
    additionalMileageRate: number;
  }

  function calculateAdditionalMileage(data: ReservationData) {
    const {
      mileageAtPickup,
      mileageAtDropOff,
      dailyAllowedMileage,
      numberOfDays,
      additionalMileageRate
    } = data;

    const distanceTravelled = mileageAtDropOff - mileageAtPickup;

    const allowedDistance = dailyAllowedMileage * numberOfDays;
    const additionalKM = Math.max(0, distanceTravelled - allowedDistance);

    const additionalKMPrice = additionalKM * (additionalMileageRate || 0);

    return {
      additionalKM,
      additionalKMPrice
    };
  }

  const result = calculateAdditionalMileage({
    mileageAtPickup: reservation.mileageAtPickup || 0,
    mileageAtDropOff: values.mileageAtDropOff || 0,
    dailyAllowedMileage: reservation.dailyAllowedMileage || 0,
    numberOfDays: reservation.numberOfDays || 0,
    additionalMileageRate: reservation.additionalMileageRate || 0
  });

  const { setFieldValue } = useFormikContext<any>();
  useEffect(() => {
    setFieldValue('additionalMileageAtDropOff', result.additionalKM || 0);
    setFieldValue('additionalMileagePrice', result.additionalKMPrice || 0);
  }, [result.additionalKM, result.additionalKMPrice, setFieldValue]);

  return (
    <>
      <div className="grid gap-5">
        {/* Dropoff Date and Time */}
        <div className="grid lg:grid-cols-2 gap-5">
          {/* Dropoff Date */}
          <div className="grid gap-2.5">
            <label className="form-label">
              <FormattedMessage id="RESERVATION.DROPOFF.DATE" defaultMessage="Dropoff Date" />
            </label>
            <Field type="date" name="dropOffDate" className="input" />
          </div>

          {/* Dropoff Time */}
          <div className="grid gap-2.5">
            <label className="form-label">
              <FormattedMessage id="RESERVATION.DROPOFF.TIME" defaultMessage="Dropoff Time" />
            </label>
            <Field type="time" name="dropOffTime" className="input" />
          </div>
        </div>
      </div>
      <div className="">
        <h5 className="text-lg font-semibold mb-3">
          <FormattedMessage id="RESERVATION.DROPOFF.EXPENSES" defaultMessage="Expenses" />
        </h5>
        {/* Fuel Status & Price */}
        <div className="grid lg:grid-cols-4 gap-3 mb-5">
          <div className="flex gap-2 flex-col">
            <label className="form-label">
              <FormattedMessage
                id="RESERVATION.DROPOFF.FUEL_STATUS_DELIVERY_TIME"
                defaultMessage="Fuel Status at Delivery Time"
              />
            </label>
            <Field
              type="number"
              name="fuelStatusAtPickup"
              className="input"
              disabled
              value={reservation.fuelStatusAtPickup || 0}
              placeholder={intl.formatMessage({
                id: 'RESERVATION.DROPOFF.FUEL_STATUS_DELIVERY_TIME.PLACEHOLDER',
                defaultMessage: '20'
              })}
            />
            <ErrorMessage
              name="fuelStatusAtPickup"
              component="div"
              className="text-red-500 text-sm mt-1"
            />
          </div>
          <div className="flex gap-2 flex-col">
            <label className="form-label">
              <FormattedMessage
                id="RESERVATION.DROPOFF.FUEL_STATUS_UPON_RECEIPT"
                defaultMessage="Fuel Status upon Receipt"
              />
            </label>
            <Field
              type="number"
              name="fuelStatusAtDropOff"
              className="input"
              placeholder={intl.formatMessage({
                id: 'RESERVATION.DROPOFF.FUEL_STATUS_UPON_RECEIPT.PLACEHOLDER',
                defaultMessage: '10'
              })}
            />
            <ErrorMessage
              name="fuelStatusAtDropOff"
              component="div"
              className="text-red-500 text-sm mt-1"
            />
          </div>
          <div className="flex gap-2 flex-col col-span-2">
            <label className="form-label">
              <FormattedMessage
                id="RESERVATION.DROPOFF.PRICE"
                defaultMessage="Fuel Price at Delivery Time"
              />
            </label>
            <Field
              type="number"
              name="fuelPrice"
              className="input"
              placeholder={intl.formatMessage({
                id: 'RESERVATION.DROPOFF.PRICE.PLACEHOLDER',
                defaultMessage: '1'
              })}
            />
            <ErrorMessage name="fuelPrice" component="div" className="text-red-500 text-sm mt-1" />
          </div>
        </div>
        {/* Mileage & Price */}
        <div className="grid lg:grid-cols-4 gap-3 mb-5">
          <div className="flex gap-2 flex-col">
            <label className="form-label">
              <FormattedMessage
                id="RESERVATION.DROPOFF.KM_DELIVERY_TIME"
                defaultMessage="Mileage at Delivery Time"
              />
            </label>
            <Field
              type="number"
              name="mileageAtPickup"
              className="input"
              disabled
              value={reservation.mileageAtPickup || 0}
              placeholder={intl.formatMessage({
                id: 'RESERVATION.DROPOFF.KM_DELIVERY_TIME.PLACEHOLDER',
                defaultMessage: '20'
              })}
            />
            <ErrorMessage
              name="mileageAtPickup"
              component="div"
              className="text-red-500 text-sm mt-1"
            />
          </div>
          <div className="flex gap-2 flex-col">
            <label className="form-label">
              <FormattedMessage
                id="RESERVATION.DROPOFF.KM_RECEIPT_TIME"
                defaultMessage="Mileage at Receipt Time"
              />
            </label>
            <Field
              type="number"
              name="mileageAtDropOff"
              className="input"
              placeholder={intl.formatMessage({
                id: 'RESERVATION.DROPOFF.KM_RECEIPT_TIME.PLACEHOLDER',
                defaultMessage: '20'
              })}
            />
            <ErrorMessage
              name="mileageAtDropOff"
              component="div"
              className="text-red-500 text-sm mt-1"
            />
          </div>
          <div className="flex gap-2 flex-col">
            <label className="form-label">
              <FormattedMessage
                id="RESERVATION.DROPOFF.ADDITIONAL_KM"
                defaultMessage="Additional KM"
              />
            </label>
            <Field
              type="number"
              name="additionalMileageAtDropOff"
              className="input"
              disabled
              placeholder={intl.formatMessage({
                id: 'RESERVATION.DROPOFF.ADDITIONAL_KM.PLACEHOLDER',
                defaultMessage: '20'
              })}
            />
            <ErrorMessage
              name="additionalMileageAtDropOff"
              component="div"
              className="text-red-500 text-sm mt-1"
            />
          </div>
          <div className="flex gap-2 flex-col">
            <label className="form-label">
              <FormattedMessage id="RESERVATION.DROPOFF.PRICE" defaultMessage="Price" />
            </label>
            <Field
              type="number"
              name="additionalMileagePrice"
              disabled
              className="input"
              placeholder={intl.formatMessage({
                id: 'RESERVATION.DROPOFF.PRICE.PLACEHOLDER',
                defaultMessage: '20'
              })}
            />
            <ErrorMessage
              name="additionalMileagePrice"
              component="div"
              className="text-red-500 text-sm mt-1"
            />
          </div>
        </div>
        {/* HGS Fees */}
        <div className="grid lg:grid-cols-2 gap-5">
          {/* HGS Fees */}
          <div className="grid gap-2.5">
            <label className="form-label">
              <FormattedMessage id="RESERVATION.DROPOFF.HGS_FEES" defaultMessage="HGS Fees" />
            </label>
            <Field
              type="number"
              name="hgsFees"
              className="input"
              placeholder={intl.formatMessage({
                id: 'RESERVATION.DROPOFF.HGS_FEES.PLACEHOLDER',
                defaultMessage: 'Enter HGS fees'
              })}
            />
            <ErrorMessage name="hgsFees" component="div" className="text-red-500 text-sm mt-1" />
          </div>
        </div>
      </div>
    </>
  );
};

const RentalInfoBlock = (props: AddReservationPageProps) => {
  return (
    <div className="card pb-2.5">
      <RentalInfo {...props} />
    </div>
  );
};

export { RentalInfo, RentalInfoBlock };
