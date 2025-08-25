import React, { useState, useEffect } from 'react';
import { Modal, Box, CircularProgress } from '@mui/material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { FormattedMessage, useIntl } from 'react-intl';
import { useSnackbar } from 'notistack';
import { extendReservation, ReservationDetails } from '@/api/reservations';
import { KeenIcon } from '@/components';
import { CalendarRange } from 'lucide-react';

interface ExtendReservationModalProps {
  open: boolean;
  onClose: () => void;
  reservation: ReservationDetails;
  onSuccess?: () => void;
}

const ExtendReservationModal: React.FC<ExtendReservationModalProps> = ({
  open,
  onClose,
  reservation,
  onSuccess
}) => {
  const intl = useIntl();
  const { enqueueSnackbar } = useSnackbar();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Function to calculate initial values based on current reservation
  const getInitialValues = () => {
    const currentDropOff = new Date(reservation.dropOffDate);
    currentDropOff.setDate(currentDropOff.getDate() + 1);
    return {
      dropOffDate: currentDropOff.toISOString().split('T')[0],
      dropOffTime: reservation.dropOffTime
    };
  };

  const modalStyle = {
    position: 'absolute' as const,
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: 450,
    bgcolor: 'background.paper',
    borderRadius: 2,
    boxShadow: 24,
    p: 0,
    outline: 'none'
  };

  const validationSchema = Yup.object({
    dropOffDate: Yup.date()
      .required(intl.formatMessage({ id: 'VALIDATION.REQUIRED' }))
      .test(
        'min-date',
        intl.formatMessage(
          { id: 'RESERVATION.EXTEND.VALIDATION.MIN_DATE' },
          { date: new Date(reservation.dropOffDate).toLocaleDateString() }
        ),
        function (value) {
          if (!value) return false;
          const minDate = new Date(reservation.dropOffDate);
          const selectedDate = new Date(value);
          return selectedDate > minDate;
        }
      ),
    dropOffTime: Yup.string().required(intl.formatMessage({ id: 'VALIDATION.REQUIRED' }))
  });

  const formik = useFormik({
    initialValues: getInitialValues(),
    validationSchema,
    enableReinitialize: true,
    onSubmit: async (values) => {
      setIsSubmitting(true);
      try {
        const response = await extendReservation({
          id: reservation.id,
          dropOffDate: values.dropOffDate,
          dropOffTime: values.dropOffTime
        });

        if (response.success) {
          enqueueSnackbar(
            intl.formatMessage(
              { id: 'RESERVATION.EXTEND.SUCCESS' },
              {
                date: new Date(values.dropOffDate).toLocaleDateString()
              }
            ),
            { variant: 'success' }
          );
          onSuccess?.();
          onClose();
        } else {
          enqueueSnackbar(response.message || 'Update failed', { variant: 'error' });
        }
      } catch (error) {
        console.error('Error extending reservation:', error);
        enqueueSnackbar(intl.formatMessage({ id: 'RESERVATION.EXTEND.ERROR' }), {
          variant: 'error'
        });
      } finally {
        setIsSubmitting(false);
      }
    }
  });

  // Reset form when modal opens
  useEffect(() => {
    if (open) {
      formik.resetForm();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const handleClose = () => {
    if (!isSubmitting) {
      formik.resetForm();
      onClose();
    }
  };

  return (
    <Modal open={open} onClose={handleClose} disableEscapeKeyDown={isSubmitting}>
      <Box sx={modalStyle} className="bg-white dark:bg-gray-800">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            <FormattedMessage id="RESERVATION.EXTEND.TITLE" defaultMessage="Extend Reservation" />
          </h2>
          <button
            className="btn btn-sm btn-icon btn-light btn-clear"
            onClick={handleClose}
            disabled={isSubmitting}
          >
            <KeenIcon icon="cross" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={formik.handleSubmit} className="p-6">
          <div className="mb-6">
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              <FormattedMessage
                id="RESERVATION.EXTEND.DESCRIPTION"
                defaultMessage="Select a new drop-off date to extend this reservation. The new date must be after the current drop-off date."
              />
            </p>

            {/* Current drop-off date info */}
            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 mb-4">
              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <CalendarRange className="w-4 h-4" />
                <span>
                  <FormattedMessage
                    id="RESERVATION.EXTEND.CURRENT_DROPOFF"
                    defaultMessage="Current drop-off date:"
                  />{' '}
                  <span className="font-medium text-gray-900 dark:text-white">
                    {new Date(reservation.dropOffDate).toLocaleDateString()}
                  </span>
                </span>
              </div>
            </div>

            {/* Extension details */}
            {formik.values.dropOffDate && formik.values.dropOffTime && (
              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 mb-4">
                <div className="text-sm">
                  {(() => {
                    const currentDateTime = new Date(
                      `${reservation.dropOffDate}T${reservation.dropOffTime}`
                    );
                    const newDateTime = new Date(
                      `${formik.values.dropOffDate}T${formik.values.dropOffTime}`
                    );
                    const timeDifferenceMs = newDateTime.getTime() - currentDateTime.getTime();
                    const daysDifference = Math.ceil(timeDifferenceMs / (1000 * 60 * 60 * 24));

                    if (daysDifference > 0) {
                      return (
                        <div className="flex items-center gap-2 text-blue-700 dark:text-blue-300">
                          <CalendarRange className="w-4 h-4" />
                          <span>
                            <FormattedMessage
                              id="RESERVATION.EXTEND.DAYS_ADDED"
                              defaultMessage="Adding {count} {count, plural, one {day} other {days}} to the reservation"
                              values={{ count: daysDifference }}
                            />
                          </span>
                        </div>
                      );
                    } else if (daysDifference === 0) {
                      return (
                        <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                          <CalendarRange className="w-4 h-4" />
                          <span>
                            <FormattedMessage
                              id="RESERVATION.EXTEND.NO_CHANGE"
                              defaultMessage="No change in duration"
                            />
                          </span>
                        </div>
                      );
                    } else {
                      return (
                        <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
                          <CalendarRange className="w-4 h-4" />
                          <span>
                            <FormattedMessage
                              id="RESERVATION.EXTEND.SHORTENING"
                              defaultMessage="This would shorten the reservation by {count} {count, plural, one {day} other {days}}"
                              values={{ count: Math.abs(daysDifference) }}
                            />
                          </span>
                        </div>
                      );
                    }
                  })()}
                </div>
              </div>
            )}

            {/* New drop-off date and time inputs */}
            <div className="grid grid-cols-2 gap-4">
              {/* Date input */}
              <div>
                <label
                  htmlFor="dropOffDate"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                >
                  <FormattedMessage
                    id="RESERVATION.EXTEND.NEW_DROPOFF_DATE"
                    defaultMessage="New Drop-off Date"
                  />
                  <span className="text-red-500 ml-1">*</span>
                </label>
                <input
                  type="date"
                  id="dropOffDate"
                  name="dropOffDate"
                  value={formik.values.dropOffDate}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  disabled={isSubmitting}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white ${
                    formik.touched.dropOffDate && formik.errors.dropOffDate
                      ? 'border-red-500'
                      : 'border-gray-300'
                  }`}
                />
                {formik.touched.dropOffDate && formik.errors.dropOffDate && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                    {formik.errors.dropOffDate}
                  </p>
                )}
              </div>

              {/* Time input */}
              <div>
                <label
                  htmlFor="dropOffTime"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                >
                  <FormattedMessage
                    id="RESERVATION.EXTEND.NEW_DROPOFF_TIME"
                    defaultMessage="New Drop-off Time"
                  />
                  <span className="text-red-500 ml-1">*</span>
                </label>
                <input
                  type="time"
                  id="dropOffTime"
                  name="dropOffTime"
                  value={formik.values.dropOffTime}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  disabled={isSubmitting}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white ${
                    formik.touched.dropOffTime && formik.errors.dropOffTime
                      ? 'border-red-500'
                      : 'border-gray-300'
                  }`}
                />
                {formik.touched.dropOffTime && formik.errors.dropOffTime && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                    {formik.errors.dropOffTime}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3">
            <button
              type="button"
              className="btn btn-light"
              onClick={handleClose}
              disabled={isSubmitting}
            >
              <FormattedMessage id="COMMON.CANCEL" defaultMessage="Cancel" />
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting || !formik.isValid}
            >
              {isSubmitting && <CircularProgress size={16} color="inherit" className="me-2" />}
              <FormattedMessage
                id="RESERVATION.EXTEND.CONFIRM"
                defaultMessage="Extend Reservation"
              />
            </button>
          </div>
        </form>
      </Box>
    </Modal>
  );
};

export default ExtendReservationModal;
