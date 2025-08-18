import { KeenIcon } from '@/components';
import { Modal, ModalBody, ModalContent, ModalHeader } from '@/components/modal';
import { ViolationFormComponent } from '@/pages/violation/components';
import { FormattedMessage } from 'react-intl';

interface ViolationModalProps {
  open: boolean;
  onClose: () => void;
  reservationId: string;
  customerId: string;
  customerName: string | null;
  vehiclePlate: string | null;
  vehicleId: string | null;
  onSuccess?: () => void;
}

const ViolationModal = ({
  open,
  onClose,
  reservationId,
  customerId,
  customerName,
  vehiclePlate,
  vehicleId,
  onSuccess
}: ViolationModalProps) => {
  const handleSubmitSuccess = () => {
    onSuccess?.();
    onClose();
  };

  return (
    <Modal open={open}>
      <ModalContent className="modal-center w-full max-w-[800px] max-h-[95%] scrollable-y-auto">
        <ModalHeader className="justify-between border-b">
          <h2 className="modal-title">
            <FormattedMessage id="VIOLATION.ADD.TITLE" />
          </h2>
          <button className="btn btn-sm btn-icon btn-light btn-clear" onClick={onClose}>
            <KeenIcon icon="cross" />
          </button>
        </ModalHeader>

        <ModalBody className="p-6">
          <ViolationFormComponent
            reservationId={reservationId}
            customerId={customerId}
            customerName={customerName || undefined}
            vehiclePlate={vehiclePlate || undefined}
            vehicleId={vehicleId || undefined}
            showReservationSearch={false}
            submitCallback={handleSubmitSuccess}
            cancelCallback={onClose}
          />
        </ModalBody>
      </ModalContent>
    </Modal>
  );
};

export default ViolationModal;
