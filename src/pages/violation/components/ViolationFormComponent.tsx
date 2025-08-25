import { createViolation, ViolationModel, updateViolation } from '@/api/violation';
import { ResponseModel } from '@/api/response';
import { ViolationTypeDropdownSearch } from './ViolationTypeDropdownSearch';
import axios, { AxiosError } from 'axios';
import { format } from 'date-fns';
import { useSnackbar } from 'notistack';
import React, { useState, useEffect } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { createPortal } from 'react-dom';
import { CircularProgress } from '@mui/material';
import { ReservationSearch } from '@/components/blocks/ReservationSearch';
import { getCustomerDetails } from '@/api/customers';
import { useQuery } from '@tanstack/react-query';

const SaveButtonPortal = ({
  formId,
  isLoading,
  violation,
  cancelCallback
}: {
  formId: string;
  isLoading: boolean;
  violation?: ViolationModel;
  cancelCallback?: () => void;
}) => {
  const [container, setContainer] = useState<HTMLElement | null>(null);

  useEffect(() => {
    const buttonContainer = document.getElementById('form-action-button-container');
    if (buttonContainer) {
      setContainer(buttonContainer);
    }
  }, []);

  const buttons = (
    <div className="flex gap-2.5">
      {cancelCallback && (
        <button
          type="button"
          className="text-red-700 hover:text-white border bg-red-100 border-red-700 hover:bg-red-800 focus:ring-4 focus:outline-none focus:ring-red-300 font-medium rounded-lg text-xs px-5 py-2.5 text-center dark:border-red-500 dark:text-red-500 dark:hover:text-white dark:hover:bg-red-600 dark:focus:ring-red-900"
          onClick={cancelCallback}
        >
          <FormattedMessage id="COMMON.CANCEL" />
        </button>
      )}
      <button
        type="submit"
        form={formId}
        disabled={isLoading}
        className="focus:outline-none text-white bg-green-500 w-40 hover:bg-green-800 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-xs px-5 py-2.5 dark:bg-green-600 dark:hover:bg-green-700 dark:focus:ring-green-800"
      >
        {isLoading ? (
          <>
            <CircularProgress size={16} color="inherit" className="mr-2" />
            <FormattedMessage id="COMMON.SAVING" />
          </>
        ) : violation ? (
          <FormattedMessage id="COMMON.SAVE" />
        ) : (
          <FormattedMessage id="COMMON.ADD" />
        )}
      </button>
    </div>
  );

  return (
    <>
      <div className="flex justify-end pt-6">{buttons}</div>
      {container && createPortal(buttons, container)}
    </>
  );
};

export interface ViolationFormComponentProps {
  violation?: ViolationModel;
  reservationId?: string;
  customerId?: string;
  vehiclePlate?: string;
  vehicleId?: string;
  customerName?: string;
  submitCallback?: () => void;
  cancelCallback?: () => void;
  showReservationSearch?: boolean;
}

const ViolationFormComponent = ({
  violation,
  reservationId,
  customerId,
  vehiclePlate,
  vehicleId,
  customerName,
  submitCallback,
  cancelCallback,
  showReservationSearch = true
}: ViolationFormComponentProps) => {
  const [selectedStatus, setSelectedStatus] = useState<'unpaid' | 'paid'>(
    (violation?.status as 'unpaid' | 'paid') || 'unpaid'
  );
  const [selectedCustomer, setSelectedCustomer] = useState<{
    id: string;
    name: string;
  }>({ id: customerId || violation?.customerId || '', name: customerName || '' });
  const [selectedVehicle, setSelectedVehicle] = useState<{
    id: string;
    plate: string;
  }>({
    id: vehicleId || violation?.vehicleId || '',
    plate: vehiclePlate || violation?.vehiclePlate || ''
  });

  const intl = useIntl();
  const { enqueueSnackbar } = useSnackbar();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const formId = 'violation-form';

  // Get customer details for reservation display
  const { data: customerDetails } = useQuery({
    queryKey: ['customer-details', selectedCustomer.id],
    queryFn: () => getCustomerDetails(selectedCustomer.id!),
    enabled: Boolean(selectedCustomer.id)
  });

  const handleSelectReservation = (reservation: {
    customerId: string;
    customerName: string;
    vehiclePlate: string;
    vehicleId: string;
  }) => {
    setSelectedCustomer({
      id: reservation.customerId,
      name: reservation.customerName
    });
    setSelectedVehicle({
      id: reservation.vehicleId,
      plate: reservation.vehiclePlate
    });
  };

  const handleEmptyReservation = () => {
    setSelectedCustomer({ id: '', name: '' });
    setSelectedVehicle({ id: '', plate: '' });
  };

  useEffect(() => {
    if (customerDetails?.fullName) {
      setSelectedCustomer((prev) => ({
        ...prev,
        name: customerDetails.fullName
      }));
    }
  }, [customerDetails]);

  // Create reservation display text similar to ReservationSearch
  const reservationDisplayText =
    reservationId && selectedCustomer.name && vehiclePlate
      ? `${selectedCustomer.name} - ${vehiclePlate}`
      : reservationId;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    const data = new FormData(e.target as HTMLFormElement);
    try {
      let res;
      if (violation?.id) {
        // Update existing violation
        res = await updateViolation(violation.id, data);
      } else {
        // Create new violation
        res = await createViolation(data);
      }

      enqueueSnackbar(res.message, {
        variant: 'success'
      });
      submitCallback?.();
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const axiosError = error as AxiosError<ResponseModel<never>>;
        enqueueSnackbar(
          axiosError.response?.data.message || intl.formatMessage({ id: 'COMMON.ERROR' }),
          { variant: 'error' }
        );
      } else {
        enqueueSnackbar(intl.formatMessage({ id: 'COMMON.ERROR' }), { variant: 'error' });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <form id={formId} onSubmit={handleSubmit} className="grid gap-5">
        {/* Reservation Search - Only show if enabled and no reservationId is provided */}
        {showReservationSearch && !reservationId && (
          <ReservationSearch
            initialSearch={
              violation?.reservationId && violation?.customerId && violation?.vehiclePlate
                ? {
                    id: violation.reservationId,
                    customerId: violation.customerId,
                    vehiclePlate: violation.vehiclePlate
                  }
                : undefined
            }
            required={false}
            place="bottom"
            onSelect={(val) => handleSelectReservation(val)}
            onEmpty={handleEmptyReservation}
          />
        )}

        {/* Reservation fields when provided */}
        {reservationId && (
          <>
            <div className="flex flex-col gap-2.5">
              <label className="form-label">
                <FormattedMessage id="VIOLATION.FORM.RESERVATION" />
              </label>
              <input
                type="text"
                className="input"
                value={reservationDisplayText || ''}
                disabled
                readOnly
              />
              <input type="hidden" name="reservationId" value={reservationId} />
            </div>
          </>
        )}

        <div className="grid lg:grid-cols-2 gap-5">
          <div className="flex flex-col gap-2.5">
            <label className="form-label">
              <FormattedMessage id="VIOLATION.FORM.CUSTOMER" />
            </label>
            <>
              <input
                type="text"
                className="input"
                value={selectedCustomer.name || ''}
                disabled
                readOnly
              />
              <input
                name="customerId"
                type="text"
                className="hidden"
                value={selectedCustomer.id || ''}
              />
            </>
          </div>

          <div className="flex flex-col gap-2.5">
            <label className="form-label">
              <FormattedMessage id="VIOLATION.FORM.VEHICLE" />
            </label>
            <>
              <input
                type="text"
                className="input"
                value={selectedVehicle.plate || ''}
                disabled
                readOnly
              />
              <input type="hidden" name="vehicleId" value={selectedVehicle.id || ''} />
              <input type="hidden" name="ident" value="" />
              <input type="hidden" name="plate" value={selectedVehicle.plate || ''} />
            </>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-5">
          <div className="flex flex-col gap-2.5">
            <label className="form-label">
              <FormattedMessage id="VIOLATION.FORM.TYPE" />
            </label>
            <ViolationTypeDropdownSearch
              initialSearch={
                violation?.type
                  ? {
                      title: violation.type,
                      code: violation.type
                    }
                  : undefined
              }
            />
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-5">
          <div className="flex flex-col gap-2.5">
            <label className="form-label">
              <FormattedMessage id="VIOLATION.FORM.DATE" />
            </label>
            <input
              required
              type="date"
              className="input w-full dark:[color-scheme:dark]"
              name="date"
              placeholder={intl.formatMessage({ id: 'COMMON.DATE.FORMAT' })}
              defaultValue={
                violation?.startDate && format(new Date(violation.startDate), 'yyyy-MM-dd')
              }
            />
          </div>
          <div className="grid gap-2.5">
            <label className="form-label">
              <FormattedMessage id="VIOLATION.FORM.AMOUNT" />
            </label>
            <input
              type="number"
              id="amount"
              name="amount"
              className="input"
              placeholder={intl.formatMessage({ id: 'VIOLATION.FORM.PRICE.PLACEHOLDER' })}
              defaultValue={violation?.amount}
            />
          </div>
        </div>
        <div className="w-full grid gap-2.5">
          <label className="form-label col-span-6">
            <FormattedMessage id="VIOLATION.FORM.STATUS" />
          </label>

          {/* Unpaid Option */}
          <div
            className={`flex items-center gap-2 p-2 rounded-md border border-dashed hover:bg-gray-100 transition-colors cursor-pointer 
              ${selectedStatus === 'unpaid' ? 'border-blue-500' : 'border-gray-300'}`}
            onClick={() => setSelectedStatus('unpaid')}
          >
            <input
              type="radio"
              id="unpaid"
              name="status"
              value="unpaid"
              checked={selectedStatus === 'unpaid'}
              onChange={() => setSelectedStatus('unpaid')}
              className="hidden"
            />
            <label htmlFor="unpaid" className="flex items-center gap-2 cursor-pointer w-full">
              <div
                className={`w-4 h-4 rounded-full bg-gray-200
          ${selectedStatus === 'unpaid' ? 'border-4 border-blue-500' : 'border-2 border-gray-300'}`}
              />
              <span className="text-yellow-500">
                <FormattedMessage id="VIOLATION.STATUS.UNPAID" />
              </span>
            </label>
          </div>

          {/* Paid Option */}
          <div
            className={`flex items-center gap-2 p-2 rounded-md border border-dashed hover:bg-gray-100 transition-colors cursor-pointer
              ${selectedStatus === 'paid' ? 'border-blue-500' : 'border-gray-300'}`}
            onClick={() => setSelectedStatus('paid')}
          >
            <input
              type="radio"
              id="paid"
              name="status"
              value="paid"
              checked={selectedStatus === 'paid'}
              onChange={() => setSelectedStatus('paid')}
              className="hidden"
            />
            <label htmlFor="paid" className="flex items-center gap-2 cursor-pointer w-full">
              <div
                className={`w-4 h-4 rounded-full bg-gray-200
                  ${selectedStatus === 'paid' ? 'border-4 border-blue-500' : 'border-2 border-gray-300'}`}
              />
              <span className="text-green-500">
                <FormattedMessage id="VIOLATION.STATUS.PAID" />
              </span>
            </label>
          </div>
        </div>
      </form>

      <SaveButtonPortal
        formId={formId}
        isLoading={isSubmitting}
        violation={violation}
        cancelCallback={cancelCallback}
      />
    </>
  );
};

export { ViolationFormComponent };
