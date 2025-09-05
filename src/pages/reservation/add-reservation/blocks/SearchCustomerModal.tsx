import { Modal, ModalContent, ModalBody } from '@/components/modal';
import CustomerSearchPage from '@/components/blocks/create-customer/CustomerSearchPage';

interface SearchCustomerModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: (customerId: string, customerName: string) => void;
}

const SearchCustomerModal = ({ open, onClose, onSuccess }: SearchCustomerModalProps) => {
  return (
    <Modal open={open} onClose={onClose}>
      <ModalContent className="modal-center w-full max-w-2xl max-h-[95%] scrollable-y-auto">
        <ModalBody className="p-0">
          <CustomerSearchPage
            onSuccess={(id, name) => {
              onSuccess?.(id, name);
              onClose();
            }}
            navigateAfterAssign={false}
          />
        </ModalBody>
      </ModalContent>
    </Modal>
  );
};

export { SearchCustomerModal };
