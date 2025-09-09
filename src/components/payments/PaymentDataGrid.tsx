import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { DataGrid, KeenIcon } from '@/components';
import {
  Menu,
  MenuIcon,
  MenuItem,
  MenuLink,
  MenuSub,
  MenuTitle,
  MenuToggle
} from '@/components/menu';
import { ColumnDef } from '@tanstack/react-table';
import { FormattedMessage, useIntl } from 'react-intl';
import { useSnackbar } from 'notistack';
import { useDialogs } from '@toolpad/core/useDialogs';
import { toAbsoluteUrl } from '@/utils';
import { Payment, PaymentType, PaymentMethod, paymentApi } from '../../api/payments';
import { Invoice, invoiceApi } from '@/api/invoices';
import { PaymentModal } from './PaymentModal';
import { CircularProgress } from '@mui/material';
import { Paginated } from '@/api/common';
import { getReservationsByCustomer, ReservationDetails } from '@/api/reservations';
import { CarPlate } from '@/pages/dashboards/blocks/CarPlate';
import { createPortal } from 'react-dom';

// Helper functions to get localized payment type and method text
const getLocalizedPaymentType = (type: PaymentType, intl: any): string => {
  const messageId = `RESERVATION.PAYMENTS.TYPE.${type}`;
  return intl.formatMessage({ id: messageId });
};

const getLocalizedPaymentMethod = (method: PaymentMethod, intl: any): string => {
  const messageId = `RESERVATION.PAYMENTS.METHOD.${method}`;
  return intl.formatMessage({ id: messageId });
};

// Map payment types to badge color classes
const getTypeBadgeClass = (type: PaymentType): string => {
  switch (type) {
    case 'INITIAL':
      return 'badge-info';
    case 'INSTALLMENT':
      return 'badge-warning';
    case 'FINAL':
      return 'badge-success';
    case 'DEPOSIT':
      return 'badge-primary';
    case 'REFUND':
      return 'badge-danger';
    default:
      return 'badge-secondary';
  }
};

interface PaymentDataGridProps {
  // Context mode - determines whether to fetch by reservation or customer
  mode: 'reservation' | 'customer';
  // Required for reservation mode
  reservationId?: string;
  // Required for both modes
  customerId: string;
  customerFullName: string;
  // Optional for reservation mode
  pickUpUserId?: string;
  dropOffUserId?: string;
}

const PaymentDataGrid: React.FC<PaymentDataGridProps> = ({
  mode,
  reservationId,
  customerId,
  customerFullName,
  pickUpUserId,
  dropOffUserId
}) => {
  const intl = useIntl();
  const { enqueueSnackbar } = useSnackbar();
  const dialogs = useDialogs();

  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [isLoadingInvoice, setIsLoadingInvoice] = useState(false);
  const [invoiceError, setInvoiceError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPayment, setEditingPayment] = useState<Payment | null>(null);
  const [dataGridKey, setDataGridKey] = useState(Date.now());
  const [customerReservation, setCustomerReservation] = useState<{
    id: string;
    vehiclePlate: string;
  }>();
  const [showReservations, setShowReservations] = useState<boolean>(
    mode === 'customer' && !customerReservation?.id
  );

  // Load invoice for the reservation (only in reservation mode)
  useEffect(() => {
    if (mode !== 'reservation' || !reservationId) {
      setInvoice(null);
      setInvoiceError(null);
      return;
    }

    let isMounted = true;

    const loadInvoice = async () => {
      try {
        setIsLoadingInvoice(true);
        setInvoiceError(null);

        const invoiceData = await invoiceApi.getInvoiceByReservationId(reservationId);

        if (!isMounted) return;

        if (!invoiceData) {
          setInvoice(null);
          setInvoiceError('No invoice found for this reservation. Payments cannot be managed.');
          return;
        }

        setInvoice(invoiceData);
      } catch (error) {
        console.error('Failed to load invoice:', error);
        if (isMounted) {
          setInvoice(null);
          setInvoiceError('Failed to load invoice information. Please try again.');
        }
      } finally {
        if (isMounted) {
          setIsLoadingInvoice(false);
        }
      }
    };

    loadInvoice();

    return () => {
      isMounted = false;
    };
  }, [mode, reservationId]);

  const refetch = useCallback(() => {
    setDataGridKey(Date.now());
  }, []);

  const handleEdit = useCallback((payment: Payment) => {
    setEditingPayment(payment);
    setIsModalOpen(true);
  }, []);

  const handleAdd = useCallback(() => {
    setEditingPayment(null);
    setIsModalOpen(true);
  }, []);

  const handleReservationClick = useCallback((reservationId: string, plate: string) => {
    setCustomerReservation({
      id: reservationId,
      vehiclePlate: plate
    });
    setShowReservations(false);
  }, []);

  const handleBackToReservations = useCallback(() => {
    setCustomerReservation(undefined);
    setShowReservations(true);
  }, []);

  const handleDelete = useCallback(
    async (payment: Payment) => {
      if (
        !(await dialogs.confirm(
          intl.formatMessage(
            {
              id: 'RESERVATION.PAYMENTS.DELETE.MODAL_MESSAGE'
            },
            { defaultMessage: 'Are you sure you want to delete this payment?' }
          ),
          {
            title: intl.formatMessage(
              {
                id: 'RESERVATION.PAYMENTS.DELETE.MODAL_TITLE'
              },
              { defaultMessage: 'Delete Payment' }
            ),
            okText: intl.formatMessage({ id: 'COMMON.DELETE' }),
            cancelText: intl.formatMessage({ id: 'COMMON.CANCEL' })
          }
        ))
      )
        return;

      try {
        await paymentApi.deletePayment(payment.id!);
        enqueueSnackbar(
          intl.formatMessage(
            {
              id: 'RESERVATION.PAYMENTS.DELETE.SUCCESS'
            },
            { defaultMessage: 'Payment deleted successfully' }
          ),
          { variant: 'success' }
        );
        refetch();
      } catch (error) {
        console.error('Failed to delete payment:', error);
        enqueueSnackbar(
          intl.formatMessage(
            {
              id: 'RESERVATION.PAYMENTS.DELETE.ERROR'
            },
            { defaultMessage: 'Failed to delete payment. Please try again.' }
          ),
          { variant: 'error' }
        );
      }
    },
    [intl, enqueueSnackbar, dialogs, refetch]
  );

  // Determine whether to show the add payment button based on mode and context
  const canAddPayments = useMemo(() => {
    // In customer mode, we can add payments
    if (mode === 'customer') {
      return true;
    }
    // In reservation mode, only show if we have a valid invoice
    return mode === 'reservation' && invoice !== null;
  }, [mode, invoice]);

  // Create fetch function based on mode
  const fetchPayments = useCallback(
    async (params: any): Promise<Paginated<Payment | ReservationDetails>> => {
      if (mode === 'reservation' && reservationId) {
        const response = await paymentApi.getPayments({ ...params, reservationId });
        return {
          data: response.content || [],
          totalCount: response.totalElements || 0,
          offset: response.number || 0
        };
      } else if (mode === 'customer') {
        const requestParams = {
          page: params.pageIndex || 0,
          size: params.pageSize || 10,
          offset: 0,
          sort: params.sorting?.[0]
            ? `${params.sorting[0].id},${params.sorting[0].desc ? 'desc' : 'asc'}`
            : 'paymentDate,desc',
          reservationId: customerReservation?.id
        };

        const paymentResponse = await paymentApi.getPayments(requestParams);

        // Fetch reservations for customer
        const reservationResponse = await getReservationsByCustomer(
          {
            pageIndex: params.pageIndex || 0,
            pageSize: params.pageSize || 10,
            sorting: params.sorting || []
          },
          customerId
        );

        const paidReservationIds = new Set(paymentResponse.content.map((p) => p.reservationId));

        const filteredReservations = reservationResponse.data.filter((r) =>
          paidReservationIds.has(r.id)
        );

        if (!customerReservation?.id) {
          return {
            data: filteredReservations,
            totalCount: filteredReservations.length || 0,
            offset: 0
          };
        } else {
          return {
            data: paymentResponse.content || [],
            totalCount: paymentResponse.totalElements || 0,
            offset: paymentResponse.number || 0
          };
        }
      }

      return {
        data: [],
        totalCount: 0,
        offset: 0
      };
    },
    [mode, reservationId, customerId, customerReservation]
  );

  // Reservation columns for customer mode
  const reservationColumns = useMemo<ColumnDef<ReservationDetails>[]>(
    () => [
      {
        accessorKey: 'vehiclePlate',
        header: intl.formatMessage({ id: 'VEHICLE.PLATE' }),
        cell: ({ row }) => (
          <div
            className="cursor-pointer"
            onClick={() =>
              handleReservationClick(row.original.id || '', row.original.vehiclePlate || '')
            }
          >
            <CarPlate plate={row.original.vehiclePlate || ''} />
          </div>
        )
      },
      {
        accessorKey: 'vehicleBrand',
        header: intl.formatMessage({ id: 'VEHICLE.GRID.HEADER.BRAND' }),
        cell: ({ row }) => (
          <div
            className="cursor-pointer"
            onClick={() =>
              handleReservationClick(row.original.id || '', row.original.vehiclePlate || '')
            }
          >
            {row.original.vehicleBrand}
          </div>
        )
      },
      {
        accessorKey: 'pickUpDate',
        header: intl.formatMessage({ id: 'RESERVATIONS.DETAIL.PICKUP_DATE' }),
        cell: ({ row }) => (
          <div
            className="cursor-pointer"
            onClick={() =>
              handleReservationClick(row.original.id || '', row.original.vehiclePlate || '')
            }
          >
            {new Date(row.original.pickUpDate).toLocaleDateString(intl.locale, {
              year: 'numeric',
              month: '2-digit',
              day: '2-digit'
            })}
          </div>
        )
      },
      {
        accessorKey: 'dropOffDate',
        header: intl.formatMessage({ id: 'RESERVATIONS.DETAIL.DROPOFF_DATE' }),
        cell: ({ row }) => (
          <div
            className="cursor-pointer"
            onClick={() =>
              handleReservationClick(row.original.id || '', row.original.vehiclePlate || '')
            }
          >
            {new Date(row.original.dropOffDate).toLocaleDateString(intl.locale, {
              year: 'numeric',
              month: '2-digit',
              day: '2-digit'
            })}
          </div>
        )
      }
    ],
    [intl]
  );

  const paymentColumns = useMemo<ColumnDef<Payment>[]>(
    () => [
      {
        accessorKey: 'paymentDate',
        header: intl.formatMessage(
          { id: 'RESERVATION.PAYMENTS.COLUMN.DATE' },
          { defaultMessage: 'Date' }
        ),
        cell: ({ row }) => (
          <span>
            {new Date(row.original.paymentDate).toLocaleDateString(intl.locale, {
              year: 'numeric',
              month: '2-digit',
              day: '2-digit'
            })}
          </span>
        )
      },
      {
        accessorKey: 'type',
        header: intl.formatMessage(
          { id: 'RESERVATION.PAYMENTS.COLUMN.TYPE' },
          { defaultMessage: 'Type' }
        ),
        cell: ({ row }) => (
          <span className={`badge ${getTypeBadgeClass(row.original.type)} badge-outline`}>
            {getLocalizedPaymentType(row.original.type, intl)}
          </span>
        )
      },
      {
        accessorKey: 'method',
        header: intl.formatMessage(
          { id: 'RESERVATION.PAYMENTS.COLUMN.METHOD' },
          { defaultMessage: 'Method' }
        ),
        cell: ({ row }) => (
          <span className="text-gray-600">
            {getLocalizedPaymentMethod(row.original.method, intl)}
          </span>
        )
      },
      {
        accessorKey: 'notes',
        header: intl.formatMessage(
          { id: 'RESERVATION.PAYMENTS.COLUMN.NOTES' },
          { defaultMessage: 'Notes' }
        ),
        cell: ({ row }) => (
          <span className="text-sm text-gray-600">{row.original.notes || '-'}</span>
        )
      },
      {
        accessorKey: 'amount',
        header: intl.formatMessage(
          { id: 'RESERVATION.PAYMENTS.COLUMN.AMOUNT' },
          { defaultMessage: 'Amount' }
        ),
        cell: ({ row }) => (
          <span className="font-semibold text-success">${row.original.amount.toFixed(2)}</span>
        )
      },
      {
        id: 'actions',
        header: intl.formatMessage({ id: 'COMMON.ACTIONS' }),
        cell: ({ row }) => (
          <div className="flex gap-3">
            <button
              type="button"
              className="size-7.5"
              onClick={() => handleEdit(row.original)}
              title={intl.formatMessage({ id: 'COMMON.EDIT' })}
            >
              <img
                src={toAbsoluteUrl('/media/icons/edit.svg')}
                alt={intl.formatMessage({ id: 'COMMON.EDIT' })}
                className="size-7.5"
              />
            </button>

            <Menu>
              <MenuItem toggle="dropdown" trigger="click">
                <MenuToggle>
                  <KeenIcon className="text-xl" icon="dots-vertical" />
                </MenuToggle>

                <MenuSub className="menu-default">
                  <MenuItem onClick={() => handleDelete(row.original)}>
                    <MenuLink>
                      <MenuIcon>
                        <img src={toAbsoluteUrl('/media/icons/delete-light.svg')} />
                      </MenuIcon>
                      <MenuTitle>
                        <FormattedMessage id="COMMON.DELETE" />
                      </MenuTitle>
                    </MenuLink>
                  </MenuItem>
                </MenuSub>
              </MenuItem>
            </Menu>
          </div>
        )
      }
    ],
    [intl, handleEdit, handleDelete]
  );

  if (isLoadingInvoice) {
    return (
      <div className="flex justify-center items-center p-4">
        <CircularProgress size={24} />
        <span className="ml-2">
          <FormattedMessage id="COMMON.LOADING" defaultMessage="Loading..." />
        </span>
      </div>
    );
  }

  // Don't show payment grid if in reservation mode but no invoice exists
  if (mode === 'reservation' && (invoiceError || !invoice)) {
    return (
      <div className="text-center py-4">
        <div className="text-gray-500 mb-2">
          <KeenIcon icon="information-5" className="text-2xl" />
        </div>
        <div className="text-sm text-gray-600">
          {invoiceError || (
            <FormattedMessage
              id="RESERVATION.PAYMENTS.NO_INVOICE"
              defaultMessage="No invoice found for this reservation. Payments cannot be managed until an invoice is created."
            />
          )}
        </div>
      </div>
    );
  }

  const titleMessageId =
    mode === 'customer' ? 'CUSTOMER.PAYMENTS.TITLE' : 'RESERVATION.PAYMENTS.TITLE';
  const addButtonMessageId =
    mode === 'customer' ? 'CUSTOMER.PAYMENTS.ADD' : 'RESERVATION.PAYMENTS.ADD';
  const emptyMessageId =
    mode === 'customer' ? 'CUSTOMER.PAYMENTS.NO_PAYMENTS' : 'RESERVATION.PAYMENTS.NO_PAYMENTS';

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <div className="flex gap-4 items-center">
          <h2 className="text-xl font-semibold ps-4">
            <FormattedMessage
              id={titleMessageId}
              defaultMessage={mode === 'customer' ? 'Customer Payments' : 'Payments'}
            />
          </h2>
          {mode === 'customer' && customerReservation?.id && (
            <CarPlate plate={customerReservation?.vehiclePlate} />
          )}
        </div>
        {/* Back Button - show only in customer mode when viewing payments */}
        <div className="flex gap-4 items-center">
          {mode === 'customer' && customerReservation?.id && (
            <button onClick={handleBackToReservations} className="btn bg-indigo-50 btn-sm">
              <KeenIcon icon="arrow-left" className="me-2" />
              <FormattedMessage id="COMMON.BACK" defaultMessage="Back" />
            </button>
          )}
          {canAddPayments && (
            <div>
              <button type="button" className="btn btn-primary btn-sm" onClick={handleAdd}>
                <KeenIcon icon="plus" />
                <FormattedMessage id={addButtonMessageId} defaultMessage="Add Payment" />
              </button>
            </div>
          )}
        </div>
      </div>

      <DataGrid
        key={`${dataGridKey}-${mode}-${customerReservation?.id || 'no-reservation'}`}
        columns={
          mode === 'customer' && !customerReservation?.id ? reservationColumns : paymentColumns
        }
        onFetchData={fetchPayments}
        serverSide={true}
        pagination={{ size: 10 }}
        messages={{
          empty: (
            <FormattedMessage
              id={emptyMessageId}
              defaultMessage={
                mode === 'customer'
                  ? 'No payments found for this customer.'
                  : 'No payments found for this reservation.'
              }
            />
          )
        }}
      />

      {/* Payment Modal */}
      {isModalOpen &&
        createPortal(
          <PaymentModal
            isOpen={isModalOpen}
            onClose={() => {
              setIsModalOpen(false);
              setEditingPayment(null);
              refetch();
            }}
            reservationId={reservationId}
            customerId={customerId}
            customerFullName={customerFullName}
            pickUpUserId={pickUpUserId}
            dropOffUserId={dropOffUserId}
            invoiceId={editingPayment?.invoiceId}
            editingPayment={editingPayment}
            title={
              editingPayment
                ? intl.formatMessage(
                    { id: 'RESERVATION.PAYMENTS.EDIT_MODAL_TITLE' },
                    { defaultMessage: 'Edit Payment' }
                  )
                : intl.formatMessage(
                    { id: 'RESERVATION.PAYMENTS.ADD_MODAL_TITLE' },
                    { defaultMessage: 'Add Payment' }
                  )
            }
          />,
          document.body
        )}
    </div>
  );
};

export { PaymentDataGrid };
