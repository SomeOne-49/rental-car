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
import { toAbsoluteUrl } from '@/utils';
import { ColumnDef } from '@tanstack/react-table';
import { useMemo, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import { FormattedMessage, useIntl } from 'react-intl';
import { useDialogs } from '@toolpad/core/useDialogs';
import {
  deleteReservation,
  getReservations,
  getReservationsByCustomer,
  getReservationsByVehicle,
  ReservationDetails,
  reservationStatusKey,
  reservationTypeOfRentKey
} from '@/api/reservations';
import React from 'react';
import ExtendIcon from '@/assets/svg/Extend';
import { CarPlate } from '@/pages/dashboards/blocks/CarPlate';
import { CalendarRange } from 'lucide-react';
import ExtendReservationModal from '@/components/blocks/ExtendReservationModal';

type ReservationsGridViewProps = {
  searchQuery: string;
  customerId?: string | null;
  vehicleId?: string | null;
  filters?: { id: string; value: unknown }[];
};

export default function ReservationsGridView({
  searchQuery,
  customerId,
  vehicleId,
  filters = []
}: ReservationsGridViewProps) {
  const intl = useIntl();
  const { enqueueSnackbar } = useSnackbar();
  const dialogs = useDialogs();

  const [dataGridKey, setDataGridKey] = useState(Date.now());
  const [extendModalOpen, setExtendModalOpen] = useState(false);
  const [selectedReservation, setSelectedReservation] = useState<ReservationDetails | null>(null);

  const refetch = useCallback(() => {
    setDataGridKey(Date.now());
  }, []);

  const handleExtendClick = useCallback((reservation: ReservationDetails) => {
    setSelectedReservation(reservation);
    setExtendModalOpen(true);
  }, []);

  const combinedFilters = useMemo(() => {
    const searchFilters = searchQuery.length > 0 ? [{ id: '__any', value: searchQuery }] : [];
    return [...searchFilters, ...filters];
  }, [searchQuery, filters]);

  const reservationColumns = useMemo<ColumnDef<ReservationDetails>[]>(
    () => [
      {
        accessorKey: 'customerFullName',
        header: intl.formatMessage({ id: 'RESERVATIONS.COLUMN.CUSTOMER_FULL_NAME' })
      },
      {
        accessorKey: 'status',
        header: intl.formatMessage({ id: 'RESERVATIONS.COLUMN.STATUS' }),
        cell: ({ row }) => (
          <FormattedMessage
            id={reservationStatusKey(row.original.status)}
            defaultMessage="Unknown"
          />
        )
      },
      {
        accessorKey: 'typeOfRent',
        header: intl.formatMessage({ id: 'RESERVATIONS.COLUMN.TYPE_OF_RENT' }),
        cell: ({ row }) => (
          <FormattedMessage
            id={reservationTypeOfRentKey(row.original.typeOfRent)}
            defaultMessage="Unknown"
          />
        )
      },
      {
        accessorKey: 'totalAmount',
        header: intl.formatMessage({ id: 'RESERVATIONS.COLUMN.TOTAL_AMOUNT' }),
        cell: ({ row }) => <span>{row.original.totalAmount.toFixed(2)}</span>
      },
      {
        accessorKey: 'pickUpDate',
        header: intl.formatMessage({ id: 'RESERVATIONS.COLUMN.PICKUP_DATE' }),
        cell: ({ row }) => (
          <span>
            {new Date(row.original.pickUpDate).toLocaleDateString(intl.locale, {
              year: 'numeric',
              month: '2-digit',
              day: '2-digit'
            })}
          </span>
        )
      },
      {
        accessorKey: 'dropOffDate',
        header: intl.formatMessage({ id: 'RESERVATIONS.COLUMN.DROPOFF_DATE' }),
        cell: ({ row }) => (
          <span>
            {new Date(row.original.dropOffDate).toLocaleDateString(intl.locale, {
              year: 'numeric',
              month: '2-digit',
              day: '2-digit'
            })}
          </span>
        )
      },
      {
        accessorKey: 'vehiclePlate',
        header: intl.formatMessage({ id: 'RESERVATIONS.COLUMN.VEHICLE_PLATE' }),
        cell: ({ row }) => <CarPlate plate={row.original.vehiclePlate || ''} />
      },
      {
        accessorKey: 'receive',
        header: intl.formatMessage({ id: 'RESERVATIONS.COLUMN.RECEIVE' }),
        cell: ({ row }) => {
          const pickUpDate = new Date(row.original.pickUpDate);
          const dropOffDate = new Date(row.original.dropOffDate);
          const receiveDays = Math.ceil(
            (dropOffDate.getTime() - pickUpDate.getTime()) / (1000 * 60 * 60 * 24)
          );
          return (
            <FormattedMessage
              id="COMMON.DAYS"
              defaultMessage="Receive in {count} days"
              values={{ count: receiveDays }}
            />
          );
        }
      },
      {
        accessorKey: 'endsIn',
        header: intl.formatMessage({ id: 'RESERVATIONS.COLUMN.ENDS_IN' }),
        cell: ({ row }) => {
          const dropOffDate = new Date(row.original.dropOffDate);
          const now = new Date();
          const endsInDays = Math.ceil(
            (dropOffDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
          );

          // If reservation has ended, show "ended" instead of negative days
          if (endsInDays <= 0) {
            return <FormattedMessage id="COMMON.ENDED" defaultMessage="Ended" />;
          }

          return (
            <FormattedMessage
              id="COMMON.DAYS"
              defaultMessage="Ends in {count} days"
              values={{ count: endsInDays }}
            />
          );
        }
      },
      {
        id: 'actions',
        header: intl.formatMessage({ id: 'COMMON.ACTIONS' }),
        cell: ({ row }) => (
          <div className="flex gap-3">
            <Link to={`/reservations/reservation/${row.original.id}`} className="size-7.5">
              <img
                src={toAbsoluteUrl('/media/icons/view.svg')}
                alt={intl.formatMessage({ id: 'COMMON.VIEW' })}
              />
            </Link>
            <Link to={`/reservations/edit/${row.original.id}`} className="size-7.5">
              <img
                src={toAbsoluteUrl('/media/icons/edit.svg')}
                alt={intl.formatMessage({ id: 'COMMON.EDIT' })}
                className="size-7.5"
              />
            </Link>
            <button
              onClick={() => handleExtendClick(row.original)}
              className="size-7.5 flex flex-col items-center justify-center hover:bg-blue-50 rounded transition-colors"
              title={intl.formatMessage({ id: 'RESERVATIONS.ACTIONS.EXTEND' })}
            >
              <CalendarRange className="size-5 text-blue-500" />
            </button>
            <Link
              to={`/reservations/handover/${row.original.id}`}
              className="size-7.5 flex flex-col items-center justify-center"
            >
              <ExtendIcon className="size-5" />
            </Link>

            <Menu>
              <MenuItem toggle="dropdown" trigger="click">
                <MenuToggle>
                  <KeenIcon className="text-xl" icon="dots-vertical" />
                </MenuToggle>

                <MenuSub className="menu-default">
                  <MenuItem
                    onClick={async () => {
                      if (
                        !(await dialogs.confirm(
                          intl.formatMessage({
                            id: 'DEVICE.DELETE.MODAL_MESSAGE'
                          }),
                          {
                            title: intl.formatMessage({ id: 'DEVICE.DELETE.MODAL_TITLE' }),
                            okText: intl.formatMessage({ id: 'COMMON.DELETE' }),
                            cancelText: intl.formatMessage({ id: 'COMMON.CANCEL' })
                          }
                        ))
                      )
                        return;
                      const deleteRes = await deleteReservation(row.original.id);
                      enqueueSnackbar(deleteRes.message, {
                        variant: 'success'
                      });
                      refetch();
                    }}
                  >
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
    [intl, dialogs, enqueueSnackbar, refetch, handleExtendClick]
  );

  return (
    <>
      <DataGrid
        key={`reservations-${dataGridKey}`}
        columns={reservationColumns}
        onFetchData={async (params) =>
          customerId
            ? await getReservationsByCustomer(params, customerId)
            : vehicleId
              ? await getReservationsByVehicle(params, vehicleId)
              : getReservations(params)
        }
        serverSide={true}
        pagination={{ size: 10 }}
        filters={combinedFilters}
      />

      {/* Extend Reservation Modal */}
      {selectedReservation && (
        <ExtendReservationModal
          open={extendModalOpen}
          onClose={() => {
            setExtendModalOpen(false);
            setSelectedReservation(null);
          }}
          reservation={selectedReservation}
          onSuccess={() => {
            refetch();
            setExtendModalOpen(false);
            setSelectedReservation(null);
          }}
        />
      )}
    </>
  );
}
