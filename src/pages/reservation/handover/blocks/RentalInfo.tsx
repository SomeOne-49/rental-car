import FormikFileUpload from '@/pages/vehicle/add-vehicle/components/FormikFileUpload';
import { ErrorMessage, Field, FieldProps, useFormikContext } from 'formik';
import { FormattedMessage, useIntl } from 'react-intl';

import { AdditionalServicesSection, InsuranceSection } from '../../blocks/AdditionalServices';
import { AddReservationPageProps } from '../HandOverPage';
import { ReservationDetails } from '@/api/reservations';
import { MaintenancesSection, ViolationsSection } from './ViolationsAndMaintenancesLists';
import { useEffect } from 'react';

const RentalInfo = (props: AddReservationPageProps) => {
  const { reservation: _reservation, isPickupFlow, isDropoffFlow } = props;
  return (
    <>
      <div className="card-header" id="general_settings">
        <h3 className="card-title">
          {isPickupFlow && (
            <FormattedMessage
              id="RESERVATION.PICKUP.TITLE"
              defaultMessage="Vehicle Pickup Information"
            />
          )}
          {isDropoffFlow && (
            <FormattedMessage
              id="RESERVATION.DROPOFF.TITLE"
              defaultMessage="Vehicle Dropoff Information"
            />
          )}
        </h3>
      </div>
      <div className="card-body grid gap-5">
        {_reservation && (
          <>
            {isPickupFlow && <PickupFormSection />}
            {isDropoffFlow && <DropoffFormSection reservation={_reservation} />}
          </>
        )}
      </div>
    </>
  );
};

// Pickup Form Section Component
const PickupFormSection = () => {
  const intl = useIntl();

  return (
    <div className="grid gap-5">
      <div className="grid lg:grid-cols-2 gap-5">
        {/* Mileage at Pickup */}
        <div className="grid gap-2.5">
          <label className="form-label">
            <FormattedMessage id="RESERVATION.PICKUP.MILEAGE" defaultMessage="Mileage at Pickup" />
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

        {/* Fuel Status at Pickup */}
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

      {/* Pickup Date and Time */}
      <div className="grid lg:grid-cols-2 gap-5">
        {/* Pickup Date */}
        <div className="grid gap-2.5">
          <label className="form-label">
            <FormattedMessage id="RESERVATION.PICKUP.DATE" defaultMessage="Pickup Date" />
          </label>
          <Field type="date" name="pickUpDate" className="input" />
          <ErrorMessage name="pickUpDate" component="div" className="text-red-500 text-sm mt-1" />
        </div>

        {/* Pickup Time */}
        <div className="grid gap-2.5">
          <label className="form-label">
            <FormattedMessage id="RESERVATION.PICKUP.TIME" defaultMessage="Pickup Time" />
          </label>
          <Field type="time" name="pickUpTime" className="input" />
          <ErrorMessage name="pickUpTime" component="div" className="text-red-500 text-sm mt-1" />
        </div>
      </div>

      {/* File Uploads */}
      <div className="grid lg:grid-cols-2 gap-5">
        {/* Image Upload */}
        <div className="card p-4 grid gap-2.5 overflow-auto">
          <label className="form-label card-title">
            <FormattedMessage id="RESERVATION.PICKUP.IMAGE" defaultMessage="Pickup Image" />
          </label>
          <FormikFileUpload name="imageAtPickUpFile" />
        </div>

        {/* Video Upload */}
        <div className="card p-4 grid gap-2.5 overflow-auto">
          <label className="form-label card-title">
            <FormattedMessage id="RESERVATION.PICKUP.VIDEO" defaultMessage="Pickup Video" />
          </label>
          <FormikFileUpload name="videoAtPickUpFile" />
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
                defaultMessage="Passport is Valid"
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
                defaultMessage="Licence is Valid"
              />
            </span>
          </label>
        </div>
      </div>

      {/* Process Checkboxes */}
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
                defaultMessage="Contract Details Filled"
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

      <InsuranceSection />
      <AdditionalServicesSection />
    </div>
  );
};

// Dropoff Form Section Component
const DropoffFormSection = ({ reservation }: { reservation: ReservationDetails }) => {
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
    setFieldValue(
      'additionalMileagePrice',
      values.additionalMileageAtDropOff * reservation.additionalMileageRate || 0
    );
  }, [result.additionalKM, result.additionalKMPrice, setFieldValue, values]);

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

        {/* File Uploads */}
        <div className="grid lg:grid-cols-2 gap-5">
          {/* Image Upload */}
          <div className="card p-4 grid gap-2.5 overflow-auto">
            <label className="form-label card-title">
              <FormattedMessage id="RESERVATION.DROPOFF.IMAGE" defaultMessage="Dropoff Image" />
            </label>
            <FormikFileUpload name="imageAtDropOff" />
          </div>

          {/* Video Upload */}
          <div className="card p-4 grid gap-2.5 overflow-auto">
            <label className="form-label card-title">
              <FormattedMessage id="RESERVATION.DROPOFF.VIDEO" defaultMessage="Dropoff Video" />
            </label>
            <FormikFileUpload name="videoAtDropOff" />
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
              <FormattedMessage
                id="RESERVATION.DROPOFF.ADDITIONAL_MILEAGE_PRICE"
                defaultMessage="Additional Mileage Price"
              />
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
      {/* Violations and Maintenances Sections */}
      <div className="mt-8">
        <h5 className="text-lg font-semibold mb-4">
          <FormattedMessage
            id="RESERVATION.DROPOFF.ADDITIONAL_CHARGES"
            defaultMessage="Additional Charges"
          />
        </h5>
        <div className="grid lg:grid-cols-2 gap-5">
          {/* Violations Section */}
          <ViolationsSection reservationId={reservation.id} />

          {/* Maintenances Section */}
          <MaintenancesSection reservationId={reservation.id} />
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
