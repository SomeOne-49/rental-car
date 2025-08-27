import { CustomerDetails } from '@/api/customers';
import { deleteReservation, ReservationDetails } from '@/api/reservations';
import { DeleteIcon, EditIcon } from '@/assets/svg';
import ExtendIcon from '@/assets/svg/Extend';
import { MaintenanceIcon, ViolationsIcon } from '@/assets/svg/menu-icons-tsx';
import { useAppRouting } from '@/routing/useAppRouting';
import { useDialogs } from '@toolpad/core/useDialogs';
import { useSnackbar } from 'notistack';
import { useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { useParams } from 'react-router-dom';
import { CalendarRange } from 'lucide-react';
import MaintenanceModal from './MaintenanceModal';
import ViolationModal from './ViolationModal';
import ExtendReservationModal from '@/components/blocks/ExtendReservationModal';

interface ToolbarProps {
  reservation?: ReservationDetails | null;
  customer?: CustomerDetails | null;
  onMaintenanceSuccess?: () => void;
  onViolationSuccess?: () => void;
  onReservationUpdate?: () => void;
}

const Toolbar = ({
  reservation,
  customer,
  onMaintenanceSuccess,
  onViolationSuccess,
  onReservationUpdate
}: ToolbarProps) => {
  const { enqueueSnackbar } = useSnackbar();
  const intl = useIntl();
  const dialogs = useDialogs();
  const { id } = useParams();
  const navigate = useAppRouting();
  const [isMaintenanceModalOpen, setIsMaintenanceModalOpen] = useState(false);
  const [isViolationModalOpen, setIsViolationModalOpen] = useState(false);
  const [isExtendModalOpen, setIsExtendModalOpen] = useState(false);

  const handleOpenMaintenanceModal = () => {
    if (reservation) {
      setIsMaintenanceModalOpen(true);
    }
  };

  const handleOpenViolationModal = () => {
    if (reservation) {
      setIsViolationModalOpen(true);
    }
  };

  const handleMaintenanceSuccess = () => {
    onMaintenanceSuccess?.();
    setIsMaintenanceModalOpen(false);
  };

  const handleViolationSuccess = () => {
    onViolationSuccess?.();
    setIsViolationModalOpen(false);
  };

  return (
    <div>
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">
          <FormattedMessage id="RESERVATIONS.DETAIL.TITLE" />
        </h1>
        <div className="flex justify-end items-center gap-2 flex-wrap">
          <a href={`/reservations/edit/${id}`}>
            <button className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium border-2 border-green-500 rounded-md">
              <EditIcon className="w-4 h-4" /> <FormattedMessage id="RESERVATIONS.EDIT" />
            </button>
          </a>

          <button
            onClick={handleOpenMaintenanceModal}
            disabled={!reservation}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium border-2 border-[#1BC5BD] rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#1BC5BD] hover:text-white transition-colors"
          >
            <MaintenanceIcon className="w-4 h-4" />
            <FormattedMessage id="VEHICLE.TOOLBAR.MAINTENANCE" />
          </button>

          <button
            onClick={handleOpenViolationModal}
            disabled={!reservation}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium border-2 border-red-500 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-red-500 hover:text-white transition-colors"
          >
            <ViolationsIcon className="w-4 h-4" />
            <FormattedMessage id="VEHICLE.TOOLBAR.VIOLATIONS" />
          </button>

          <button
            onClick={() => setIsExtendModalOpen(true)}
            disabled={!reservation}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium border-2 border-blue-500 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-500 hover:text-white transition-colors"
          >
            <CalendarRange className="w-4 h-4" />
            <FormattedMessage id="RESERVATIONS.ACTIONS.EXTEND" />
          </button>

          <a href={`/reservations/handover/${id}`}>
            <button className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium border-2 border-amber-500 rounded-md">
              <ExtendIcon className="w-4 h-4" /> <FormattedMessage id="RESERVATIONS.HANDOVER" />
            </button>
          </a>

          <button
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium border-2 border-red-500 rounded-md"
            onClick={async () => {
              if (!id) return;
              if (
                !(await dialogs.confirm(
                  intl.formatMessage({
                    id: 'RESERVATIONS.DELETE.MODAL_MESSAGE'
                  }),
                  {
                    title: intl.formatMessage({ id: 'RESERVATIONS.DELETE.MODAL_TITLE' }),
                    okText: intl.formatMessage({ id: 'COMMON.DELETE' }),
                    cancelText: intl.formatMessage({ id: 'COMMON.CANCEL' })
                  }
                ))
              )
                return;
              const delRes = await deleteReservation(id);
              enqueueSnackbar(delRes.message, {
                variant: 'success'
              });
              navigate('/reservations/reservation');
            }}
          >
            <DeleteIcon className="w-4 h-4" />
            <FormattedMessage id="RESERVATIONS.DELETE" />
          </button>
        </div>
      </div>

      {/* Extend Reservation Modal */}
      {reservation && (
        <ExtendReservationModal
          open={isExtendModalOpen}
          onClose={() => setIsExtendModalOpen(false)}
          reservation={reservation}
          onSuccess={() => {
            onReservationUpdate?.();
            setIsExtendModalOpen(false);
          }}
        />
      )}

      {/* Maintenance Modal */}
      {reservation && (
        <MaintenanceModal
          open={isMaintenanceModalOpen}
          onClose={() => setIsMaintenanceModalOpen(false)}
          reservationId={reservation.id}
          customerId={reservation.customerId}
          customerName={customer?.fullName || reservation.customerFullName || null}
          vehiclePlate={reservation.vehiclePlate}
          vehicleId={reservation.vehicleId}
          onSuccess={handleMaintenanceSuccess}
        />
      )}

      {/* Violation Modal */}
      {reservation && (
        <ViolationModal
          open={isViolationModalOpen}
          onClose={() => setIsViolationModalOpen(false)}
          reservationId={reservation.id}
          customerId={reservation.customerId}
          customerName={customer?.fullName || reservation.customerFullName || null}
          vehiclePlate={reservation.vehiclePlate}
          vehicleId={reservation.vehicleId}
          onSuccess={handleViolationSuccess}
        />
      )}
    </div>
  );
};

export default Toolbar;
