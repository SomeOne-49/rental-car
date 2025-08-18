import {
  deleteReservation,
  ReservationDetails,
  reservationStatusKey,
  reservationTypeOfRentKey
} from '@/api/reservations';
import { toAbsoluteUrl } from '@/utils';
import { Link } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import { FormattedMessage, useIntl } from 'react-intl';
import { useDialogs } from '@toolpad/core/useDialogs';
import { CarPlate } from '@/pages/dashboards/blocks/CarPlate';
import ExtendIcon from '@/assets/svg/Extend';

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

  if (!reservation) {
    return (
      <div className="m-2 flex hover:shadow-md h-full w-full flex-col flex-shrink-0 rounded-2xl border border-[#E7E8ED] dark:border-gray-200 overflow-hidden">
        <div className="h-1 w-full" style={{ backgroundColor: '#212121' }} />
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'UNCONFIRMED':
        return '#FFA800';
      case 'CONFIRMED':
        return '#1BC5BD';
      case 'INPROGRESS':
        return '#3699FF';
      case 'CANCELED':
        return '#F64E60';
      case 'COMPLETED':
        return '#8950FC';
      default:
        return '#212121';
    }
  };

  const pickUpDate = new Date(reservation.pickUpDate);
  const dropOffDate = new Date(reservation.dropOffDate);
  const now = new Date();
  const endsInDays = Math.ceil((dropOffDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

  return (
    <div
      key={reservation.id}
      className="flex flex-col rounded-2xl border border-[#E7E8ED] overflow-hidden shadow-md"
    >
      <div className="h-1 w-full" style={{ backgroundColor: getStatusColor(reservation.status) }} />

      <div className="flex flex-col gap-3 px-8 py-6">
        <div className="flex justify-between items-center">
          <div className="text-[#3F4254] font-bold text-[22px]">
            {reservation.customerFullName || 'N/A'}
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium px-2 py-1 rounded-full bg-gray-100">
              <FormattedMessage
                id={reservationStatusKey(reservation.status)}
                defaultMessage="Unknown"
              />
            </span>
          </div>
        </div>
        <div className="text-[#B5B5C3] font-medium">
          <FormattedMessage
            id={reservationTypeOfRentKey(reservation.typeOfRent)}
            defaultMessage="Unknown"
          />
        </div>
        <div className="grid grid-cols-2 gap-x-8 gap-y-4 font-medium text-sm text-[#B5B5C3] text-nowrap">
          <div className="flex gap-1 w-36 items-center">
            <img src={toAbsoluteUrl('/media/icons/calendar.svg')} className="w-4 h-4" />
            <span className="overflow-hidden text-ellipsis">
              {pickUpDate.toLocaleDateString(intl.locale, {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit'
              })}
            </span>
          </div>
          <div className="flex gap-1 w-36 items-center">
            <img src={toAbsoluteUrl('/media/icons/calendar.svg')} className="w-4 h-4" />
            <span className="overflow-hidden text-ellipsis">
              {dropOffDate.toLocaleDateString(intl.locale, {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit'
              })}
            </span>
          </div>
          <div className="flex gap-1 w-36 items-center">
            <img src={toAbsoluteUrl('/media/icons/total.svg')} className="w-4 h-4" />
            <span className="overflow-hidden text-ellipsis">
              {reservation.totalAmount.toFixed(2)}
            </span>
          </div>
          <div className="flex gap-1 w-36 items-center">
            <img src={toAbsoluteUrl('/media/icons/clock.svg')} className="w-4 h-4" />
            <span className="overflow-hidden text-ellipsis">
              <FormattedMessage
                id="COMMON.DAYS"
                defaultMessage="Ends in {count} days"
                values={{ count: endsInDays }}
              />
            </span>
          </div>
        </div>
        <div className="mt-2">
          <CarPlate plate={reservation.vehiclePlate || ''} />
        </div>
      </div>
      <div className="text-xs border-t flex justify-center">
        <Link
          to={'/reservations/reservation/' + reservation.id}
          className="px-5 py-2 flex gap-2 hover:bg-gray-50"
          title={intl.formatMessage({ id: 'COMMON.VIEW' })}
        >
          <img src={toAbsoluteUrl('/media/icons/view-light.svg')} />
          <span>{intl.formatMessage({ id: 'COMMON.VIEW' })}</span>
        </Link>
        <Link
          to={'/reservations/edit/' + reservation.id}
          className="px-5 py-2 border-x flex gap-2 hover:bg-gray-50"
          title={intl.formatMessage({ id: 'COMMON.EDIT' })}
        >
          <img src={toAbsoluteUrl('/media/icons/edit-light.svg')} />
          <span>{intl.formatMessage({ id: 'COMMON.EDIT' })}</span>
        </Link>
        <Link
          to={'/reservations/handover/' + reservation.id}
          className="px-5 py-2 border-r flex gap-2 hover:bg-gray-50"
          title={intl.formatMessage({ id: 'RESERVATIONS.ACTIONS.HANDOVER' })}
        >
          <ExtendIcon className="size-4" />
          <span>{intl.formatMessage({ id: 'RESERVATIONS.ACTIONS.HANDOVER' })}</span>
        </Link>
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
          className="px-5 py-2 flex gap-2 hover:bg-gray-50"
          title={intl.formatMessage({ id: 'COMMON.DELETE' })}
        >
          <img src={toAbsoluteUrl('/media/icons/delete-light.svg')} />
          <span>{intl.formatMessage({ id: 'COMMON.DELETE' })}</span>
        </button>
      </div>
    </div>
  );
}
