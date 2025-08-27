import { deleteReservation, ReservationDetails } from '@/api/reservations';
import { Link } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import { FormattedMessage, useIntl } from 'react-intl';
import { useDialogs } from '@toolpad/core/useDialogs';
import { CarPlate } from '@/pages/dashboards/blocks/CarPlate';
import ExtendIcon from '@/assets/svg/Extend';
import CarBrandImage from '@/components/CarBrandsImage';
import { KeenIcon } from '@/components';
import { CalendarRange, EditIcon, TrashIcon } from 'lucide-react';
import { useState } from 'react';
import ExtendReservationModal from '../ExtendReservationModal';

type ReservationCardProps = {
  reservation?: ReservationDetails;
  refetchReservations: () => void;
  refetchStats?: () => void;
};

export default function ReservationCard({
  reservation,
  refetchStats,
  refetchReservations
}: ReservationCardProps) {
  const { enqueueSnackbar } = useSnackbar();
  const intl = useIntl();
  const dialogs = useDialogs();
  const [isExtendModalOpen, setIsExtendModalOpen] = useState(false);

  if (!reservation) {
    return (
      <div className="bg-gray-100 rounded-xl p-6 h-full animate-pulse">
        <div className="h-4 bg-gray-200 rounded mb-4"></div>
        <div className="h-4 bg-gray-200 rounded mb-2"></div>
        <div className="h-4 bg-gray-200 rounded"></div>
      </div>
    );
  }

  // Calculate days remaining
  const today = new Date();
  const dropOffDate = new Date(reservation.dropOffDate);
  const daysRemaining = Math.ceil(
    (dropOffDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );
  const totalDays = reservation.numberOfDays;
  const passedDays = totalDays - Math.max(daysRemaining, 0);
  const progressPercentage = Math.min((passedDays / totalDays) * 100, 100);

  // Format dates
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const formatTime = (timeStr: string) => {
    return timeStr.slice(0, 5); // "10:00:00" -> "10:00"
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden">
      {/* Header Section */}
      <div className="p-6 pb-4">
        <div className="flex items-start justify-between mb-4">
          {/* Customer Name */}
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 truncate">
              {reservation.customerFullName || intl.formatMessage({ id: 'COMMON.NOT_AVAILABLE' })}
            </h3>
          </div>

          {/* Brand Logo */}
          <div className="mx-4 h-10">
            <CarBrandImage
              brandName={reservation.vehicleBrand || 'default'}
              className="w-12 h-12"
            />
          </div>

          {/* Status Badge and Vehicle Plate */}
          <div className="flex flex-col items-end gap-2">
            <CarPlate
              plate={reservation.vehiclePlate || intl.formatMessage({ id: 'COMMON.NOT_AVAILABLE' })}
            />
          </div>
        </div>

        {/* Details Row */}
        <div className="grid grid-cols-4 gap-4 mb-4 rtl:text-right">
          {/* Price */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-orange-400 rounded-lg flex items-center justify-center">
              <KeenIcon icon="dollar" className="text-white text-lg" />
            </div>
            <div>
              <p className="text-xs text-gray-500">
                <FormattedMessage id="RESERVATION.CARD.PRICE" />
              </p>
              <p className="font-semibold text-gray-900">
                {intl.formatNumber(reservation.totalAmount || 0, {
                  style: 'currency',
                  currency: 'USD',
                  minimumFractionDigits: 0
                })}
              </p>
            </div>
          </div>

          {/* Pickup Date */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center">
              <CalendarRange className="text-white size-4" />
            </div>
            <div>
              <p className="text-xs text-gray-500">
                <FormattedMessage id="RESERVATION.PICKUP.DATE" />
              </p>
              <p className="font-semibold text-gray-900">{formatDate(reservation.pickUpDate)}</p>
              <p className="text-xs text-gray-500">{formatTime(reservation.pickUpTime)}</p>
            </div>
          </div>

          {/* Drop off Date */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center">
              <CalendarRange className="text-white size-4" />
            </div>
            <div>
              <p className="text-xs text-gray-500">
                <FormattedMessage id="RESERVATION.DROPOFF.DATE" />
              </p>
              <p className="font-semibold text-gray-900">{formatDate(reservation.dropOffDate)}</p>
              <p className="text-xs text-gray-500">{formatTime(reservation.dropOffTime)}</p>
            </div>
          </div>

          {/* Receive Info */}
          <div>
            <h4 className="font-semibold text-gray-900 mb-1">
              <FormattedMessage id="RESERVATION.CARD.RECEIVE" />
            </h4>
            <p className="text-xs text-gray-500 mb-1">
              <FormattedMessage
                id="RESERVATION.CARD.DURATION_INFO"
                values={{
                  days: reservation.numberOfDays
                }}
              />
            </p>
            <div className="w-full my-2">
              <div className="w-full bg-gray-200 rounded-full h-1">
                <div
                  className="bg-indigo-500 h-1 rounded-full transition-all duration-300"
                  style={{ width: `${progressPercentage}%` }}
                ></div>
              </div>
            </div>
            <p className="text-xs text-gray-600 h-8">
              {daysRemaining > 0 ? (
                <FormattedMessage
                  id="RESERVATION.CARD.ENDS_IN_DAYS"
                  values={{ days: daysRemaining }}
                />
              ) : daysRemaining === 0 ? (
                <FormattedMessage id="RESERVATION.CARD.ENDS_TODAY" />
              ) : (
                <FormattedMessage
                  id="RESERVATION.CARD.ENDED_DAYS_AGO"
                  values={{ days: Math.abs(daysRemaining) }}
                />
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Actions Row */}
      <div className="border-t border-gray-100">
        <div className="grid grid-cols-5">
          {/* View Button */}
          <Link
            to={`/reservations/${reservation.id}`}
            className="flex items-center justify-center gap-2 py-3 px-4 text-gray-600 hover:bg-gray-50 transition-colors"
          >
            <KeenIcon icon="eye" className="text-sm" />
            <span className="text-sm font-medium">
              <FormattedMessage id="COMMON.VIEW" />
            </span>
          </Link>
          <Link
            to={`/reservations/edit/${reservation.id}`}
            className="flex items-center justify-center gap-2 py-3 px-4 text-green-600 hover:bg-green-50 transition-colors"
          >
            <EditIcon className="size-4" />
            <span className="text-sm font-medium">
              <FormattedMessage id="COMMON.EDIT" />
            </span>
          </Link>

          {/* Extend Button */}
          <button
            onClick={() => setIsExtendModalOpen(true)}
            className="flex items-center justify-center gap-2 py-3 px-4 text-blue-600 hover:bg-blue-50 transition-colors"
          >
            <CalendarRange className="size-4" />
            <span className="text-sm font-medium">
              <FormattedMessage id="RESERVATIONS.ACTIONS.EXTEND" />
            </span>
          </button>

          <Link
            to={'/reservations/handover/' + reservation.id}
            className="flex items-center justify-center gap-2 py-3 px-4 text-amber-500 hover:bg-amber-50 transition-colors"
          >
            <ExtendIcon className="text-sm" />
            <span className="text-sm font-medium">
              <FormattedMessage id="RESERVATIONS.ACTIONS.HANDOVER" />
            </span>
          </Link>

          {/* Delete Button */}
          <button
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
              const delRes = await deleteReservation(reservation.id);
              enqueueSnackbar(delRes.message, {
                variant: 'success'
              });
              refetchReservations();
              refetchStats?.();
            }}
            className="flex items-center justify-center gap-2 py-3 px-4 text-orange-600 hover:bg-orange-50 transition-colors border-l border-gray-100"
          >
            <TrashIcon className="size-4" />
            <span className="text-sm font-medium">
              <FormattedMessage id="COMMON.DELETE" />
            </span>
          </button>
        </div>
      </div>

      {/* Extend Modal */}
      {reservation && (
        <ExtendReservationModal
          open={isExtendModalOpen}
          onClose={() => setIsExtendModalOpen(false)}
          reservation={reservation}
          onSuccess={() => {
            refetchReservations();
            refetchStats?.();
          }}
        />
      )}
    </div>
  );
}
