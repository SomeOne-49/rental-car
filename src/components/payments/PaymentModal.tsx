import { Modal, ModalContent, ModalHeader, ModalBody } from '@/components/modal';
import { KeenIcon } from '@/components';
import { FC } from 'react';
import { FormattedMessage } from 'react-intl';
import { PaymentForm } from './PaymentForm';
import { PaymentModalProps } from './types';

const PaymentModal: FC<PaymentModalProps> = ({
  isOpen,
  onClose,
  reservationId,
  customerId,
  customerFullName,
  pickUpUserId,
  dropOffUserId,
  invoiceId,
  editingPayment,
  title
}) => {
  return (
    <Modal open={isOpen} onClose={onClose}>
      <ModalContent className="modal-center w-full max-w-4xl max-h-[95%] scrollable-y-auto">
        <ModalHeader className="justify-between border-b">
          <h3 className="modal-title">
            {title || (
              <FormattedMessage
                id="RESERVATION.PAYMENTS.MODAL_TITLE"
                defaultMessage="Manage Payments"
              />
            )}
          </h3>
          <button
            type="button"
            className="btn btn-sm btn-icon btn-light btn-clear"
            onClick={onClose}
          >
            <KeenIcon icon="cross" />
          </button>
        </ModalHeader>

        <ModalBody className="p-0">
          <PaymentForm
            reservationId={reservationId}
            customerId={customerId}
            customerFullName={customerFullName}
            pickUpUserId={pickUpUserId}
            dropOffUserId={dropOffUserId}
            invoiceId={invoiceId}
            editingPayment={editingPayment}
            onPaymentAdded={() => {
              // Close modal when payment is successfully added/updated
              onClose();
            }}
          />
        </ModalBody>
      </ModalContent>
    </Modal>
  );
};

export { PaymentModal };
