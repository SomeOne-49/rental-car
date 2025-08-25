import FormikFileUpload from '@/pages/vehicle/add-vehicle/components/FormikFileUpload';
import { ErrorMessage, Field, useFormikContext } from 'formik';
import { FormattedMessage, useIntl } from 'react-intl';

import { ReservationDetails } from '@/api/reservations';
import { PaymentDataGrid } from '@/components/payments';
import { useEffect } from 'react';
import { MaintenancesSection, ViolationsSection } from './ViolationsAndMaintenancesLists';
const DropoffFormSection = ({
  reservation,
  isEditMode
}: {
  reservation: ReservationDetails;
  isEditMode?: boolean;
}) => {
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
  }, [
    result.additionalKM,
    result.additionalKMPrice,
    setFieldValue,
    values,
    reservation.additionalMileageRate
  ]);

  return (
    <div>
      {!isEditMode && (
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
              <FormikFileUpload name="imageAtDropOffFile" />
              <ErrorMessage
                name="imageAtDropOffFile"
                component="div"
                className="text-red-500 text-sm mt-1"
              />
            </div>

            {/* Video Upload */}
            <div className="card p-4 grid gap-2.5 overflow-auto">
              <label className="form-label card-title">
                <FormattedMessage id="RESERVATION.DROPOFF.VIDEO" defaultMessage="Dropoff Video" />
              </label>
              <FormikFileUpload name="videoAtDropOffFile" />
              <ErrorMessage
                name="videoAtDropOffFile"
                component="div"
                className="text-red-500 text-sm mt-1"
              />
            </div>
          </div>
        </div>
      )}
      <div className="mt-6">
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
            <Field type="number" name="fuelStatusAtDropOff" className="input" />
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
            <Field type="number" name="fuelPrice" className="input" />
            <ErrorMessage name="fuelPrice" component="div" className="text-red-500 text-sm mt-1" />
          </div>
        </div>
        {/* Mileage & Price */}
        <div className="grid lg:grid-cols-4 gap-3 mb-5">
          <div className="flex gap-2 flex-col col-span-2">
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
          <div className="flex gap-2 flex-col col-span-2">
            <label className="form-label">
              <FormattedMessage
                id="RESERVATION.DROPOFF.KM_RECEIPT_TIME"
                defaultMessage="Mileage at Receipt Time"
              />
            </label>
            <Field type="number" name="mileageAtDropOff" className="input" />
            <ErrorMessage
              name="mileageAtDropOff"
              component="div"
              className="text-red-500 text-sm mt-1"
            />
          </div>
          <div className="flex gap-2 flex-col">
            <label className="form-label">
              <FormattedMessage
                id="RESERVATION.DROPOFF.ALLOWED_MILEAGE"
                defaultMessage="Allowed Mileage"
              />
            </label>
            <Field
              type="number"
              name="allowedMileage"
              className="input"
              disabled
              value={reservation.totalAllowedMileage || 0}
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
                id="RESERVATION.DROPOFF.ADDITIONAL_MILEAGE_RATE"
                defaultMessage="Allowed Mileage"
              />
            </label>
            <Field
              type="number"
              name="additionalMileageRate"
              className="input"
              disabled
              value={reservation.additionalMileageRate || 0}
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
      {!isEditMode && (
        <div className="mt-6">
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
      )}

      {/* Payment Management Section */}
      <div className="mt-6">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <FormattedMessage id="RESERVATION.PAYMENTS.TITLE" defaultMessage="Payments" />
            </h3>
          </div>
          <div className="card-body">
            <PaymentDataGrid
              mode="reservation"
              reservationId={reservation.id}
              customerId={reservation.customerId}
              customerFullName={reservation.customerFullName || ''}
              pickUpUserId={reservation.pickUpUserId}
              dropOffUserId={reservation.dropOffUserId}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export { DropoffFormSection };
