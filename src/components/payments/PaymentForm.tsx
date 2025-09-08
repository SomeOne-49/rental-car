import React, { useState, useEffect } from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { CircularProgress } from '@mui/material';
import { FormattedMessage, useIntl } from 'react-intl';
import { KeenIcon } from '@/components';
import { ReservationSearch } from '@/components/blocks/ReservationSearch';
import { PaymentFormProps } from './types';
import { Payment, PaymentType, PaymentMethod, paymentApi } from '@/api/payments';
import { Invoice, invoiceApi } from '@/api/invoices';
import { getReservationsByCustomer } from '@/api/reservations';
import { useSnackbar } from 'notistack';

// Helper function to format currency
const formatCurrency = (amount: number, currency = 'USD'): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency
  }).format(amount);
};

// Helper functions to get localized payment type and method text
const getLocalizedPaymentType = (type: PaymentType, intl: any): string => {
  const messageId = `RESERVATION.PAYMENTS.TYPE.${type}`;
  return intl.formatMessage({ id: messageId });
};

const getLocalizedPaymentMethod = (method: PaymentMethod, intl: any): string => {
  const messageId = `RESERVATION.PAYMENTS.METHOD.${method}`;
  return intl.formatMessage({ id: messageId });
};

const paymentSchema = Yup.object().shape({
  type: Yup.string().required('Payment type is required'),
  method: Yup.string().required('Payment method is required'),
  amount: Yup.number().min(0.01, 'Amount must be greater than 0').required('Amount is required'),
  paymentDate: Yup.date().required('Payment date is required'),
  notes: Yup.string()
});

const PaymentForm: React.FC<PaymentFormProps> = ({
  reservationId,
  customerId,
  customerFullName,
  pickUpUserId,
  dropOffUserId,
  invoiceId, // New optional parameter
  editingPayment,
  onPaymentAdded,
  readonly = false
}) => {
  const intl = useIntl();
  const { enqueueSnackbar } = useSnackbar();
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [invoiceError, setInvoiceError] = useState<string | null>(null);

  // State for reservation selection in customer mode
  const [selectedReservation, setSelectedReservation] = useState<{
    id: string;
    customerId: string;
    customerName: string;
    vehiclePlate: string;
    vehicleId: string;
  } | null>(null);

  const isEditMode = !!editingPayment;
  const isCustomerMode = !reservationId && !invoiceId && !isEditMode; // Customer mode when creating new payment without context

  // Calculate paid and remaining amounts
  const paidAmount = payments.reduce((sum, payment) => sum + payment.amount, 0);
  const remainingAmount = invoice ? invoice.totalAmount - paidAmount : 0;

  // Handle reservation selection in customer mode
  const handleReservationSelect = async (reservation: {
    customerId: string;
    customerName: string;
    vehiclePlate: string;
    vehicleId: string;
  }) => {
    try {
      setIsLoading(true);
      setInvoiceError(null);

      // Fetch all reservations for this customer to find the matching one
      const reservationsResponse = await getReservationsByCustomer(
        { start: 0, end: 99 }, // Get first 100 reservations
        reservation.customerId
      );

      // Find the reservation that matches the selected vehicle plate
      const matchingReservation = reservationsResponse.data.find(
        (res) =>
          res.vehiclePlate === reservation.vehiclePlate && res.vehicleId === reservation.vehicleId
      );

      if (!matchingReservation) {
        setInvoiceError('Could not find the selected reservation details.');
        return;
      }

      // Set the selected reservation with the full data including ID
      setSelectedReservation({
        id: matchingReservation.id,
        customerId: reservation.customerId,
        customerName: reservation.customerName,
        vehiclePlate: reservation.vehiclePlate,
        vehicleId: reservation.vehicleId
      });

      // Now fetch the invoice for this reservation
      const invoiceData = await invoiceApi.getInvoiceByReservationId(matchingReservation.id);

      if (!invoiceData) {
        setInvoice(null);
        setInvoiceError(
          'No invoice found for this reservation. Please select a different reservation or create an invoice first.'
        );
        return;
      }

      setInvoice(invoiceData);

      // Load payments for this reservation
      const paymentsResponse = await paymentApi.getPayments({
        reservationId: matchingReservation.id
      });
      const paymentsData = paymentsResponse?.content || [];
      setPayments(Array.isArray(paymentsData) ? paymentsData : []);
    } catch (error) {
      console.error('Failed to handle reservation selection:', error);
      setInvoiceError('Failed to load reservation data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReservationClear = () => {
    setSelectedReservation(null);
    setInvoice(null);
    setPayments([]);
    setInvoiceError(null);
  };

  // Load invoice and payments when component mounts or dependencies change

  // First fetch the invoice (if not provided), then load payments if invoice exists
  useEffect(() => {
    // If invoiceId is provided as parameter, use it directly
    if (invoiceId) {
      const loadInvoiceById = async () => {
        try {
          setIsLoading(true);
          setInvoiceError(null);

          const invoiceData = await invoiceApi.getInvoiceById(invoiceId);

          if (!invoiceData) {
            setInvoice(null);
            setPayments([]);
            setInvoiceError('Invoice not found. Payments cannot be managed.');
            return;
          }

          setInvoice(invoiceData);

          // Load payments for the reservation if we have reservationId
          if (reservationId) {
            const response = await paymentApi.getPayments({ reservationId });
            const paymentsData = response?.content || [];
            setPayments(Array.isArray(paymentsData) ? paymentsData : []);
          } else {
            // If no reservationId, we can't load payments for this form
            setPayments([]);
          }
        } catch (error) {
          console.error('Failed to load invoice:', error);
          setInvoice(null);
          setPayments([]);
          setInvoiceError('Failed to load invoice information. Please try again.');
        } finally {
          setIsLoading(false);
        }
      };

      loadInvoiceById();
      return;
    }

    // If no invoiceId provided, try to fetch by reservationId (legacy behavior)
    if (!reservationId) {
      setInvoice(null);
      setPayments([]);
      setInvoiceError(null);
      return;
    }

    let isMounted = true;

    const loadInvoiceAndPayments = async () => {
      try {
        setIsLoading(true);
        setInvoiceError(null);

        // First, fetch the invoice for this reservation
        const invoiceData = await invoiceApi.getInvoiceByReservationId(reservationId);

        if (!isMounted) return;

        if (!invoiceData) {
          setInvoice(null);
          setPayments([]);
          setInvoiceError('No invoice found for this reservation. Payments cannot be managed.');
          return;
        }

        setInvoice(invoiceData);

        // If invoice exists, load payments
        const response = await paymentApi.getPayments({ reservationId });
        const paymentsData = response?.content || [];

        if (isMounted) {
          setPayments(Array.isArray(paymentsData) ? paymentsData : []);
        }
      } catch (error) {
        console.error('Failed to load invoice and payments:', error);
        if (isMounted) {
          setInvoice(null);
          setPayments([]);
          setInvoiceError('Failed to load invoice information. Please try again.');
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadInvoiceAndPayments();

    return () => {
      isMounted = false;
    };
  }, [reservationId, invoiceId]);

  const handlePaymentSubmit = async (values: any, { resetForm }: any) => {
    if (!invoice) {
      setInvoiceError('No invoice available. Cannot create/update payment.');
      return;
    }

    // When using invoiceId directly, we need a reservationId for payment creation
    // In customer mode, this might come from the editing payment, the invoice, or selected reservation
    const effectiveReservationId =
      reservationId ||
      selectedReservation?.id ||
      editingPayment?.reservationId ||
      invoice.reservationId;

    if (!effectiveReservationId) {
      enqueueSnackbar(
        intl.formatMessage({
          id: 'PAYMENTS.FORM.NO_RESERVATION_CONTEXT',
          defaultMessage: 'No reservation context available. Cannot create/update payment.'
        }),
        { variant: 'error' }
      );
      return;
    }

    try {
      setIsSubmitting(true);

      const paymentData = {
        type: values.type as PaymentType,
        method: values.method as PaymentMethod,
        notes: values.notes || '',
        amount: parseFloat(values.amount),
        paymentDate: new Date(values.paymentDate).toISOString(),
        invoiceId: invoice.id, // Use the invoice ID from the fetched invoice
        reservationId: effectiveReservationId,
        customerId,
        customerFullName,
        pickUpUserId: pickUpUserId || '',
        dropOffUserId: dropOffUserId || ''
      };

      let resultPayment: Payment;

      if (isEditMode && editingPayment) {
        // Update existing payment
        resultPayment = await paymentApi.updatePayment({
          ...paymentData,
          id: editingPayment.id!
        });
      } else {
        // Create new payment
        resultPayment = await paymentApi.createPayment(paymentData);
      }

      // Update local state if not in modal mode
      if (!isEditMode) {
        setPayments((prev) => [...prev, resultPayment]);
      }

      // Notify parent component
      if (onPaymentAdded) {
        onPaymentAdded(resultPayment);
      }

      // Reset form only if creating new
      if (!isEditMode) {
        resetForm();
      }
    } catch (error) {
      console.error(`Failed to ${isEditMode ? 'update' : 'create'} payment:`, error);
      enqueueSnackbar(
        intl.formatMessage({
          id: isEditMode
            ? 'PAYMENTS.FORM.UPDATE_PAYMENT_ERROR'
            : 'PAYMENTS.FORM.CREATE_PAYMENT_ERROR',
          defaultMessage: `Failed to ${isEditMode ? 'update' : 'create'} payment. Please try again.`
        }),
        { variant: 'error' }
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeletePayment = async (paymentId: string) => {
    // Use enqueueSnackbar for confirmation and error
    // For confirmation, you may want to use a custom dialog in your project, but for now, we'll use window.confirm as before
    if (!window.confirm('Are you sure you want to delete this payment?')) {
      return;
    }

    try {
      await paymentApi.deletePayment(paymentId);
      setPayments((prev) => prev.filter((p) => p.id !== paymentId));
      enqueueSnackbar(
        intl.formatMessage({
          id: 'PAYMENTS.FORM.DELETE_PAYMENT_SUCCESS',
          defaultMessage: 'Payment deleted successfully.'
        }),
        { variant: 'success' }
      );
    } catch (error) {
      console.error('Failed to delete payment:', error);
      enqueueSnackbar(
        intl.formatMessage({
          id: 'PAYMENTS.FORM.DELETE_PAYMENT_ERROR',
          defaultMessage: 'Failed to delete payment. Please try again.'
        }),
        { variant: 'error' }
      );
    }
  };

  const totalAmount =
    Array.isArray(payments) && payments.length > 0
      ? payments.reduce((sum, payment) => {
          return sum + (typeof payment?.amount === 'number' ? payment.amount : 0);
        }, 0)
      : 0;

  if (isLoading) {
    return (
      <div className="card">
        <div className="card-body flex justify-center items-center p-8">
          <CircularProgress size={24} />
          <span className="ml-2">
            <FormattedMessage id="COMMON.LOADING" defaultMessage="Loading..." />
          </span>
        </div>
      </div>
    );
  }

  // Show error message if no invoice exists (but not in customer mode where user needs to select reservation first)
  if ((invoiceError || !invoice) && !(isCustomerMode && !selectedReservation)) {
    return (
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">
            <FormattedMessage id="RESERVATION.PAYMENTS.TITLE" defaultMessage="Payments" />
          </h3>
        </div>
        <div className="card-body">
          <div className="text-center py-8">
            <div className="text-gray-500 mb-2">
              <KeenIcon icon="information-5" className="text-4xl" />
            </div>
            <div className="text-gray-600">
              {invoiceError || (
                <FormattedMessage
                  id="RESERVATION.PAYMENTS.NO_INVOICE"
                  defaultMessage="No invoice found for this reservation. Payments cannot be managed until an invoice is created."
                />
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // If being used in modal for single payment add/edit
  if (isEditMode || onPaymentAdded) {
    return (
      <div className="card">
        <div className="card-body space-y-4">
          {/* Reservation Selection in Customer Mode */}
          {isCustomerMode && (
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200 mb-4">
              <h3 className="text-lg font-semibold mb-3 text-blue-800">
                <FormattedMessage
                  id="PAYMENTS.FORM.SELECT_RESERVATION"
                  defaultMessage="Select Reservation"
                />
              </h3>
              {selectedReservation ? (
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="font-medium">{selectedReservation.customerName}</div>
                      <div className="text-sm text-gray-600">
                        {selectedReservation.vehiclePlate}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleReservationClear}
                      className="text-red-600 hover:text-red-800 text-sm"
                    >
                      <FormattedMessage id="COMMON.CLEAR" defaultMessage="Clear" />
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="text-sm text-blue-700 mb-3">
                    <FormattedMessage
                      id="PAYMENTS.FORM.RESERVATION_SELECT_INSTRUCTION"
                      defaultMessage="Please select a reservation to create a payment for."
                    />
                  </div>
                  <ReservationSearch onSelect={handleReservationSelect} onEmpty={() => {}} />
                </>
              )}
            </div>
          )}

          {/* Invoice Information Display */}
          {(invoice || invoiceError || (isCustomerMode && !selectedReservation)) && (
            <div className="card p-4 rounded-lg mb-4">
              <h3 className="text-lg font-semibold mb-3">
                <FormattedMessage
                  id="PAYMENTS.FORM.INVOICE_INFO"
                  defaultMessage="Invoice Information"
                />
              </h3>
              {isLoading ? (
                <div className="flex items-center justify-center py-4">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  <span className="ml-2">
                    <FormattedMessage id="COMMON.LOADING" defaultMessage="Loading..." />
                  </span>
                </div>
              ) : invoice ? (
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="font-medium">
                      <FormattedMessage
                        id="PAYMENTS.FORM.INVOICE_NUMBER"
                        defaultMessage="Invoice Number"
                      />
                      :
                    </span>
                    <span>{invoice.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">
                      <FormattedMessage
                        id="PAYMENTS.FORM.TOTAL_AMOUNT"
                        defaultMessage="Total Amount"
                      />
                      :
                    </span>
                    <span className="font-bold text-lg">{formatCurrency(invoice.totalAmount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">
                      <FormattedMessage
                        id="PAYMENTS.FORM.PAID_AMOUNT"
                        defaultMessage="Paid Amount"
                      />
                      :
                    </span>
                    <span className="text-green-600">{formatCurrency(paidAmount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">
                      <FormattedMessage
                        id="PAYMENTS.FORM.REMAINING_AMOUNT"
                        defaultMessage="Remaining Amount"
                      />
                      :
                    </span>
                    <span className="text-red-600">{formatCurrency(remainingAmount)}</span>
                  </div>
                </div>
              ) : invoiceError ? (
                <div className="text-red-600 bg-red-50 p-3 rounded">{invoiceError}</div>
              ) : isCustomerMode && !selectedReservation ? (
                <div className="text-blue-600 bg-blue-50 p-3 rounded">
                  <FormattedMessage
                    id="PAYMENTS.FORM.SELECT_RESERVATION_FIRST"
                    defaultMessage="Please select a reservation first to view invoice information."
                  />
                </div>
              ) : (
                <div className="text-gray-500">
                  <FormattedMessage
                    id="PAYMENTS.FORM.NO_INVOICE_FOUND"
                    defaultMessage="No invoice found"
                  />
                </div>
              )}
            </div>
          )}

          {/* Payment Form - only show when we have invoice or when not in customer mode without selection */}
          {(invoice || !isCustomerMode || selectedReservation) && (
            <Formik
              initialValues={{
                type: (editingPayment?.type || 'INITIAL') as PaymentType,
                method: (editingPayment?.method || 'CASH') as PaymentMethod,
                amount: editingPayment?.amount?.toString() || '',
                paymentDate: editingPayment?.paymentDate
                  ? new Date(editingPayment.paymentDate).toISOString().slice(0, 16)
                  : new Date().toISOString().slice(0, 16),
                notes: editingPayment?.notes || ''
              }}
              validationSchema={paymentSchema}
              onSubmit={handlePaymentSubmit}
            >
              {({ isSubmitting: formSubmitting }) => (
                <Form className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="form-label">
                        <FormattedMessage
                          id="RESERVATION.PAYMENTS.TYPE"
                          defaultMessage="Payment Type"
                        />
                      </label>
                      <Field as="select" name="type" className="select">
                        <option value="INITIAL">
                          <FormattedMessage
                            id="RESERVATION.PAYMENTS.TYPE.INITIAL"
                            defaultMessage="Initial"
                          />
                        </option>
                        <option value="INSTALLMENT">
                          <FormattedMessage
                            id="RESERVATION.PAYMENTS.TYPE.INSTALLMENT"
                            defaultMessage="Installment"
                          />
                        </option>
                        <option value="FINAL">
                          <FormattedMessage
                            id="RESERVATION.PAYMENTS.TYPE.FINAL"
                            defaultMessage="Final"
                          />
                        </option>
                        <option value="DEPOSIT">
                          <FormattedMessage
                            id="RESERVATION.PAYMENTS.TYPE.DEPOSIT"
                            defaultMessage="Deposit"
                          />
                        </option>
                        <option value="REFUND">
                          <FormattedMessage
                            id="RESERVATION.PAYMENTS.TYPE.REFUND"
                            defaultMessage="Refund"
                          />
                        </option>
                      </Field>
                      <ErrorMessage name="type" component="div" className="text-danger text-sm" />
                    </div>

                    <div>
                      <label className="form-label">
                        <FormattedMessage
                          id="RESERVATION.PAYMENTS.METHOD"
                          defaultMessage="Payment Method"
                        />
                      </label>
                      <Field as="select" name="method" className="select">
                        <option value="CASH">
                          <FormattedMessage
                            id="RESERVATION.PAYMENTS.METHOD.CASH"
                            defaultMessage="Cash"
                          />
                        </option>
                        <option value="CARD">
                          <FormattedMessage
                            id="RESERVATION.PAYMENTS.METHOD.CARD"
                            defaultMessage="Card"
                          />
                        </option>
                        <option value="BANK_TRANSFER">
                          <FormattedMessage
                            id="RESERVATION.PAYMENTS.METHOD.BANK_TRANSFER"
                            defaultMessage="Bank Transfer"
                          />
                        </option>
                      </Field>
                      <ErrorMessage name="method" component="div" className="text-danger text-sm" />
                    </div>

                    <div>
                      <label className="form-label">
                        <FormattedMessage
                          id="RESERVATION.PAYMENTS.AMOUNT"
                          defaultMessage="Amount"
                        />
                      </label>
                      <Field
                        type="number"
                        name="amount"
                        min="0"
                        className="input"
                        placeholder="0.00"
                      />
                      <ErrorMessage name="amount" component="div" className="text-danger text-sm" />
                    </div>

                    <div>
                      <label className="form-label">
                        <FormattedMessage
                          id="RESERVATION.PAYMENTS.DATE"
                          defaultMessage="Payment Date"
                        />
                      </label>
                      <Field type="datetime-local" name="paymentDate" className="input" />
                      <ErrorMessage
                        name="paymentDate"
                        component="div"
                        className="text-danger text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="form-label">
                      <FormattedMessage id="RESERVATION.PAYMENTS.NOTES" defaultMessage="Notes" />
                    </label>
                    <Field
                      as="textarea"
                      name="notes"
                      rows={3}
                      className="textarea"
                      placeholder={intl.formatMessage({
                        id: 'RESERVATION.PAYMENTS.NOTES.PLACEHOLDER',
                        defaultMessage: 'Optional notes about this payment...'
                      })}
                    />
                    <ErrorMessage name="notes" component="div" className="text-danger text-sm" />
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={isSubmitting || formSubmitting}
                      className="btn btn-primary"
                    >
                      {isSubmitting || formSubmitting ? (
                        <>
                          <CircularProgress size={16} className="mr-2" />
                          <FormattedMessage id="COMMON.SAVING" defaultMessage="Saving..." />
                        </>
                      ) : (
                        <FormattedMessage
                          id={isEditMode ? 'COMMON.UPDATE' : 'COMMON.ADD'}
                          defaultMessage={isEditMode ? 'Update' : 'Add'}
                        />
                      )}
                    </button>
                  </div>
                </Form>
              )}
            </Formik>
          )}
        </div>
      </div>
    );
  }

  // For inline mode (full payment management)
  return (
    <div className="card">
      <div className="card-header">
        <h3 className="card-title">
          <FormattedMessage id="RESERVATION.PAYMENTS.TITLE" defaultMessage="Payments" />
        </h3>
      </div>

      <div className="card-body space-y-6">
        {/* Existing Payments List */}
        <div>
          <h4 className="text-md font-medium text-gray-900 mb-4">
            <FormattedMessage id="RESERVATION.PAYMENTS.HISTORY" defaultMessage="Payment History" />
          </h4>

          {(payments || []).length === 0 ? (
            <div className="text-gray-500 text-center py-4">
              <FormattedMessage
                id="RESERVATION.PAYMENTS.NO_PAYMENTS"
                defaultMessage="No payments found for this reservation."
              />
            </div>
          ) : (
            <>
              <div className="space-y-2">
                {(payments || []).map((payment) => (
                  <div
                    key={payment.id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                  >
                    <div className="flex-1">
                      <div className="flex items-center space-x-4">
                        <span className="badge badge-success badge-outline">
                          {getLocalizedPaymentType(payment.type, intl)}
                        </span>
                        <span className="text-gray-600">
                          {getLocalizedPaymentMethod(payment.method, intl)}
                        </span>
                        <span className="font-semibold text-success">
                          ${payment.amount.toFixed(2)}
                        </span>
                        <span className="text-sm text-gray-500">
                          {new Date(payment.paymentDate).toLocaleDateString()}
                        </span>
                      </div>
                      {payment.notes && (
                        <div className="text-sm text-gray-600 mt-1">{payment.notes}</div>
                      )}
                    </div>

                    {!readonly && (
                      <button
                        onClick={() => handleDeletePayment(payment.id!)}
                        className="btn btn-sm btn-icon btn-light btn-clear text-danger"
                      >
                        <KeenIcon icon="trash" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <div className="mt-4 p-4 bg-primary-light rounded-lg">
                <div className="text-lg font-semibold text-primary">
                  <FormattedMessage
                    id="RESERVATION.PAYMENTS.TOTAL_PAYMENTS"
                    defaultMessage="Total Payments: ${amount}"
                    values={{ amount: totalAmount.toFixed(2) }}
                  />
                </div>
              </div>
            </>
          )}
        </div>

        {/* Add New Payment Form */}
        {!readonly && (
          <div>
            <h4 className="text-md font-medium text-gray-900 mb-4">
              <FormattedMessage
                id="RESERVATION.PAYMENTS.ADD_NEW"
                defaultMessage="Add New Payment"
              />
            </h4>

            <Formik
              initialValues={{
                type: 'INITIAL' as PaymentType,
                method: 'CASH' as PaymentMethod,
                amount: '',
                paymentDate: new Date().toISOString().slice(0, 16),
                notes: ''
              }}
              validationSchema={paymentSchema}
              onSubmit={handlePaymentSubmit}
            >
              {({ isSubmitting: formSubmitting }) => (
                <Form className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="form-label">
                        <FormattedMessage
                          id="RESERVATION.PAYMENTS.TYPE"
                          defaultMessage="Payment Type"
                        />
                      </label>
                      <Field as="select" name="type" className="select">
                        <option value="INITIAL">
                          {intl.formatMessage({
                            id: 'RESERVATION.PAYMENTS.TYPE.INITIAL',
                            defaultMessage: 'Initial'
                          })}
                        </option>
                        <option value="INSTALLMENT">
                          {intl.formatMessage({
                            id: 'RESERVATION.PAYMENTS.TYPE.INSTALLMENT',
                            defaultMessage: 'Installment'
                          })}
                        </option>
                        <option value="FINAL">
                          {intl.formatMessage({
                            id: 'RESERVATION.PAYMENTS.TYPE.FINAL',
                            defaultMessage: 'Final'
                          })}
                        </option>
                        <option value="DEPOSIT">
                          {intl.formatMessage({
                            id: 'RESERVATION.PAYMENTS.TYPE.DEPOSIT',
                            defaultMessage: 'Deposit'
                          })}
                        </option>
                        <option value="REFUND">
                          {intl.formatMessage({
                            id: 'RESERVATION.PAYMENTS.TYPE.REFUND',
                            defaultMessage: 'Refund'
                          })}
                        </option>
                      </Field>
                      <ErrorMessage
                        name="type"
                        component="div"
                        className="text-danger text-sm mt-1"
                      />
                    </div>

                    <div>
                      <label className="form-label">
                        <FormattedMessage
                          id="RESERVATION.PAYMENTS.METHOD"
                          defaultMessage="Payment Method"
                        />
                      </label>
                      <Field as="select" name="method" className="select">
                        <option value="CASH">
                          {intl.formatMessage({
                            id: 'RESERVATION.PAYMENTS.METHOD.CASH',
                            defaultMessage: 'Cash'
                          })}
                        </option>
                        <option value="CARD">
                          {intl.formatMessage({
                            id: 'RESERVATION.PAYMENTS.METHOD.CARD',
                            defaultMessage: 'Card'
                          })}
                        </option>
                        <option value="BANK_TRANSFER">
                          {intl.formatMessage({
                            id: 'RESERVATION.PAYMENTS.METHOD.BANK_TRANSFER',
                            defaultMessage: 'Bank Transfer'
                          })}
                        </option>
                      </Field>
                      <ErrorMessage
                        name="method"
                        component="div"
                        className="text-danger text-sm mt-1"
                      />
                    </div>

                    <div>
                      <label className="form-label">
                        <FormattedMessage
                          id="RESERVATION.PAYMENTS.AMOUNT"
                          defaultMessage="Amount"
                        />
                      </label>
                      <Field type="number" name="amount" placeholder="0.00" className="input" />
                      <ErrorMessage
                        name="amount"
                        component="div"
                        className="text-danger text-sm mt-1"
                      />
                    </div>

                    <div>
                      <label className="form-label">
                        <FormattedMessage
                          id="RESERVATION.PAYMENTS.DATE"
                          defaultMessage="Payment Date"
                        />
                      </label>
                      <Field type="datetime-local" name="paymentDate" className="input" />
                      <ErrorMessage
                        name="paymentDate"
                        component="div"
                        className="text-danger text-sm mt-1"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="form-label">
                      <FormattedMessage
                        id="RESERVATION.PAYMENTS.NOTES"
                        defaultMessage="Notes (Optional)"
                      />
                    </label>
                    <Field
                      as="textarea"
                      name="notes"
                      rows={3}
                      placeholder={intl.formatMessage({
                        id: 'RESERVATION.PAYMENTS.NOTES_PLACEHOLDER',
                        defaultMessage: 'Add any additional notes about this payment...'
                      })}
                      className="textarea"
                    />
                    <ErrorMessage
                      name="notes"
                      component="div"
                      className="text-danger text-sm mt-1"
                    />
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={formSubmitting || isSubmitting}
                      className="btn btn-primary"
                    >
                      {formSubmitting || isSubmitting ? (
                        <>
                          <CircularProgress size={16} color="inherit" className="mr-2" />
                          <FormattedMessage
                            id="RESERVATION.PAYMENTS.ADDING"
                            defaultMessage="Adding Payment..."
                          />
                        </>
                      ) : (
                        <FormattedMessage
                          id="RESERVATION.PAYMENTS.ADD"
                          defaultMessage="Add Payment"
                        />
                      )}
                    </button>
                  </div>
                </Form>
              )}
            </Formik>
          </div>
        )}
      </div>
    </div>
  );
};

export { PaymentForm };
