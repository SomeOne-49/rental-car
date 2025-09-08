import { Modal, ModalContent, ModalHeader, ModalBody } from '@/components/modal';
import { KeenIcon } from '@/components';
import { FormattedMessage, useIntl } from 'react-intl';

import { createViolationType } from '@/api/violation-type';
import { useSnackbar } from 'notistack';
import axios, { AxiosError } from 'axios';
import { ResponseModel } from '@/api/response';
import React, { useState } from 'react';
import { CircularProgress } from '@mui/material';
import { ViolationTypeForm } from '@/pages/violation-types/add-violation-type/ViolationTypeForm';

interface AddViolationTypeModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: (newType: { title: string; code: string }) => void;
}

const AddViolationTypeModal = ({ open, onClose, onSuccess }: AddViolationTypeModalProps) => {
  const { enqueueSnackbar } = useSnackbar();
  const intl = useIntl();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (data: FormData) => {
    setIsLoading(true);
    try {
      const response = await createViolationType(data);
      enqueueSnackbar(response.message, {
        variant: 'success'
      });

      // Extract the created type info to pass back
      const titleEn = data.get('titleEn') as string;
      const code = data.get('code') as string;

      if (onSuccess) {
        onSuccess({ title: titleEn, code });
      }

      onClose();
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const axiosError = error as AxiosError<ResponseModel<never>>;
        enqueueSnackbar(axiosError.response?.data.message || 'An error occurred', {
          variant: 'error'
        });
      } else {
        enqueueSnackbar(intl.formatMessage({ id: 'SNACKBAR.DEFAULT_ERROR' }), {
          variant: 'error'
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleButtonClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const form = document.getElementById('add-violation-type-modal-form') as HTMLFormElement;
    if (form) {
      const formData = new FormData(form);
      handleSubmit(formData);
    }
  };

  return (
    <Modal open={open} onClose={onClose}>
      <ModalContent className="modal-center w-full max-w-[800px] max-h-[95%] scrollable-y-auto">
        <ModalHeader className="justify-between border-b">
          <h2 className="modal-title">
            <FormattedMessage id="VIOLATION_TYPE.ADD.TITLE" />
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
          <ViolationTypeForm onSubmit={handleSubmit} formId="add-violation-type-modal-form" />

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
              type="button"
              onClick={handleButtonClick}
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

export { AddViolationTypeModal };
