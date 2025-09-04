import { Modal, ModalContent, ModalHeader, ModalBody } from '@/components/modal';
import { KeenIcon } from '@/components';
import { FormattedMessage, useIntl } from 'react-intl';
import { useSnackbar } from 'notistack';
import axios, { AxiosError } from 'axios';
import { ResponseModel } from '@/api/response';
import { useState } from 'react';
import { CircularProgress } from '@mui/material';
import { createCustomer } from '@/api/customers';
import { AddCustomerPage } from '@/pages/customer/add-customer';

interface AddCustomerModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: (customerId: string, customerName: string) => void;
}

const AddCustomerModal = ({ open, onClose, onSuccess }: AddCustomerModalProps) => {
  const { enqueueSnackbar } = useSnackbar();
  const intl = useIntl();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: any) => {
    setIsLoading(true);
    e.preventDefault();
    const data = new FormData(e.target as HTMLFormElement);

    try {
      const response = await createCustomer(data);

      enqueueSnackbar(response.message, {
        variant: 'success'
      });
      onSuccess?.(response.result?.id || '', response.result?.fullName || '');
      onClose();
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const axiosError = error as AxiosError<ResponseModel<never>>;
        enqueueSnackbar(
          axiosError.response?.data.message || intl.formatMessage({ id: 'COMMON.ERROR' }),
          {
            variant: 'error'
          }
        );
      } else {
        enqueueSnackbar(intl.formatMessage({ id: 'COMMON.ERROR' }), {
          variant: 'error'
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose}>
      <ModalContent className="modal-center w-full max-w-5xl max-h-[95%] scrollable-y-auto">
        <ModalHeader className="justify-between border-b">
          <h2 className="modal-title">
            <FormattedMessage id="CUSTOMER.CREATE_NEW_CUSTOMER" />
          </h2>
          <button
            className="btn btn-sm btn-icon btn-light btn-clear"
            onClick={onClose}
            disabled={isLoading}
          >
            <KeenIcon icon="cross" />
          </button>
        </ModalHeader>

        <ModalBody className="p-6">
          <form onSubmit={handleSubmit} id="add-customer-modal-form">
            <AddCustomerPage />
          </form>

          <div className="flex justify-end gap-2.5 pt-6 border-t mt-6">
            <button
              type="button"
              className="text-red-700 hover:text-white border bg-red-100 border-red-700 hover:bg-red-800 focus:ring-4 focus:outline-none focus:ring-red-300 font-medium rounded-lg text-xs px-5 py-2.5 text-center dark:border-red-500 dark:text-red-500 dark:hover:text-white dark:hover:bg-red-600 dark:focus:ring-red-900"
              onClick={onClose}
              disabled={isLoading}
            >
              <FormattedMessage id="COMMON.CANCEL" defaultMessage="Cancel" />
            </button>
            <button
              type="submit"
              form="add-customer-modal-form"
              disabled={isLoading}
              className="focus:outline-none text-white bg-green-500 w-40 hover:bg-green-800 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-xs px-5 py-2.5 dark:bg-green-600 dark:hover:bg-green-700 dark:focus:ring-green-800"
            >
              {isLoading ? (
                <>
                  <CircularProgress size={16} color="inherit" className="mr-2" />
                  <FormattedMessage id="COMMON.ADDING" defaultMessage="Adding..." />
                </>
              ) : (
                <FormattedMessage id="COMMON.ADD" defaultMessage="Add" />
              )}
            </button>
          </div>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
};

export { AddCustomerModal };
