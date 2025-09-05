import FormikFileUpload from '@/pages/vehicle/add-vehicle/components/FormikFileUpload';
import { ErrorMessage, Field, FieldProps } from 'formik';
import { FormattedMessage, useIntl } from 'react-intl';
import { useSnackbar } from 'notistack';
import { useMemo } from 'react';

import { AdditionalServicesSection, InsuranceSection } from '../../blocks/AdditionalServices';
import { AddReservationPageProps } from '../HandOverPage';
import { DropoffFormSection } from '../../blocks/DropoffForm';
import { CarPlate } from '@/pages/dashboards/blocks/CarPlate';
import { PaymentForm } from '@/components';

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
        {_reservation?.vehiclePlate && <CarPlate plate={_reservation?.vehiclePlate} />}
      </div>
      <div className="card-body grid gap-5">
        {_reservation && (
          <>
            {isPickupFlow && <PickupFormSection reservation={_reservation} />}
            {isDropoffFlow && <DropoffFormSection reservation={_reservation} />}
          </>
        )}
      </div>
    </>
  );
};

// Pickup Form Section Component
const PickupFormSection = ({ reservation }: { reservation?: any }) => {
  const intl = useIntl();
  const { enqueueSnackbar } = useSnackbar();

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
          <div className="text-red-500 text-sm mt-1 text-center">
            <ErrorMessage name="imageAtPickUpFile" />
          </div>
        </div>

        {/* Video Upload */}
        <div className="card p-4 grid gap-2.5 overflow-auto">
          <label className="form-label card-title">
            <FormattedMessage id="RESERVATION.PICKUP.VIDEO" defaultMessage="Pickup Video" />
          </label>
          <FormikFileUpload name="videoAtPickUpFile" />
          <div className="text-red-500 text-sm mt-1 text-center">
            <ErrorMessage name="videoAtPickUpFile" />
          </div>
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

      {/* Payment Form Section for Pickup */}
      {reservation && (
        <div className="mt-6">
          <PaymentForm
            reservationId={reservation.id}
            customerId={reservation.customerId}
            customerFullName={reservation.customerName}
            pickUpUserId={reservation.pickUpUserId}
            dropOffUserId={reservation.dropOffUserId}
            onPaymentAdded={(payment) => {
              // Show success message
              console.log('Payment added successfully:', payment);
            }}
          />
        </div>
      )}
    </div>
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
