import {
  AdditionalService,
  createAdditionalService,
  CreateAdditionalServiceRequest,
  deleteAdditionalService,
  getAdditionalServices,
  updateAdditionalService,
  UpdateAdditionalServiceRequest
} from '@/api/reservations.ts';
import { ResponseModel } from '@/api/response.ts';
import {
  DataGrid,
  KeenIcon,
  Modal,
  ModalBody,
  ModalContent,
  ModalHeader,
  Menu,
  MenuIcon,
  MenuItem,
  MenuLink,
  MenuSub,
  MenuTitle,
  MenuToggle
} from '@/components';
import DebouncedSearchInput from '@/components/DebouncedInputField.tsx';
import { useCurrentLanguage } from '@/providers/index.ts';
import { toAbsoluteUrl } from '@/utils';
import { ColumnDef } from '@tanstack/react-table';
import { useDialogs } from '@toolpad/core/useDialogs';
import axios, { AxiosError } from 'axios';
import { enqueueSnackbar, useSnackbar } from 'notistack';
import React, { useCallback, useMemo, useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';

interface AdditionalServiceModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  editingAdditionalService?: AdditionalService | null;
  type: 'service' | 'insurance';
}

const AdditionalServiceModal = ({
  open,
  onClose,
  onSuccess,
  editingAdditionalService: editingAdditionalService,
  type
}: AdditionalServiceModalProps) => {
  const intl = useIntl();
  const { enqueueSnackbar } = useSnackbar();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    nameEn: editingAdditionalService?.nameEn || '',
    nameAr: editingAdditionalService?.nameAr || '',
    nameTr: editingAdditionalService?.nameTr || '',
    descriptionEn: editingAdditionalService?.descriptionEn || '',
    descriptionAr: editingAdditionalService?.descriptionAr || '',
    descriptionTr: editingAdditionalService?.descriptionTr || '',
    defaultPrice: editingAdditionalService?.defaultPrice || 0,
    specialPrice: editingAdditionalService?.specialPrice || 0,
    maxQuantity: editingAdditionalService?.maxQuantity || 0,
    image: null as File | null,
    isDailyPrice: editingAdditionalService?.isDailyPrice || false
  });
  const [priceError, setPriceError] = useState<string | null>(null);

  const isEditing = Boolean(editingAdditionalService);

  // Validation function for price comparison
  const validatePrices = (defaultPrice: number, specialPrice: number) => {
    if (specialPrice > 0 && defaultPrice > 0 && specialPrice > defaultPrice) {
      return intl.formatMessage({
        id:
          type === 'insurance'
            ? 'INSURANCE.FORM.PRICE_VALIDATION_ERROR'
            : 'ADDITIONAL_SERVICES.FORM.PRICE_VALIDATION_ERROR',
        defaultMessage: 'Special price cannot be higher than default price'
      });
    }
    return null;
  };

  // Handle default price change
  const handleDefaultPriceChange = (value: number) => {
    setFormData((prev) => ({ ...prev, defaultPrice: value }));
    const error = validatePrices(value, formData.specialPrice);
    setPriceError(error);
  };

  // Handle special price change
  const handleSpecialPriceChange = (value: number) => {
    setFormData((prev) => ({ ...prev, specialPrice: value }));
    const error = validatePrices(formData.defaultPrice, value);
    setPriceError(error);
  };

  React.useEffect(() => {
    if (editingAdditionalService) {
      setFormData({
        nameEn: editingAdditionalService.nameEn || '',
        nameAr: editingAdditionalService.nameAr || '',
        nameTr: editingAdditionalService.nameTr || '',
        descriptionEn: editingAdditionalService.descriptionEn || '',
        descriptionAr: editingAdditionalService.descriptionAr || '',
        descriptionTr: editingAdditionalService.descriptionTr || '',
        defaultPrice: editingAdditionalService.defaultPrice || 0,
        specialPrice: editingAdditionalService.specialPrice || 0,
        maxQuantity: editingAdditionalService.maxQuantity || 0,
        image: null,
        isDailyPrice: editingAdditionalService.isDailyPrice || false
      });
    } else {
      setFormData({
        nameEn: '',
        nameAr: '',
        nameTr: '',
        descriptionEn: '',
        descriptionAr: '',
        descriptionTr: '',
        defaultPrice: 0,
        specialPrice: 0,
        maxQuantity: 1,
        image: null,
        isDailyPrice: false
      });
    }
    setPriceError(null); // Reset price error when modal opens/closes
  }, [editingAdditionalService, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate prices before submission
    const priceValidationError = validatePrices(formData.defaultPrice, formData.specialPrice);
    if (priceValidationError) {
      setPriceError(priceValidationError);
      return;
    }

    setIsLoading(true);

    try {
      if (isEditing && editingAdditionalService) {
        const updateRequest: UpdateAdditionalServiceRequest = {
          id: editingAdditionalService.id,
          type: type,
          status: true,
          nameEn: formData.nameEn,
          nameAr: formData.nameAr || formData.nameEn,
          nameTr: formData.nameTr || formData.nameEn,
          descriptionEn: formData.descriptionEn,
          descriptionAr: formData.descriptionAr || formData.descriptionEn,
          descriptionTr: formData.descriptionTr || formData.descriptionEn,
          unit: 'piece',
          defaultPrice: formData.defaultPrice,
          specialPrice: formData.specialPrice,
          maxQuantity: formData.maxQuantity,
          imageFile: formData.image || undefined,
          isDailyPrice: type === 'insurance' ? true : formData.isDailyPrice
        };

        const response = await updateAdditionalService(updateRequest);

        enqueueSnackbar(
          response.message ||
            intl.formatMessage({
              id:
                type === 'insurance'
                  ? 'INSURANCE.UPDATE_SUCCESS'
                  : 'ADDITIONAL_SERVICES.UPDATE_SUCCESS',
              defaultMessage:
                type === 'insurance'
                  ? 'Insurance updated successfully'
                  : 'Service updated successfully'
            }),
          { variant: 'success' }
        );
      } else {
        const createRequest: CreateAdditionalServiceRequest = {
          type: type,
          nameEn: formData.nameEn,
          nameAr: formData.nameAr || formData.nameEn,
          nameTr: formData.nameTr || formData.nameEn,
          descriptionEn: formData.descriptionEn,
          descriptionAr: formData.descriptionAr || formData.descriptionEn,
          descriptionTr: formData.descriptionTr || formData.descriptionEn,
          unit: 'piece',
          defaultPrice: formData.defaultPrice,
          specialPrice: formData.specialPrice,
          maxQuantity: formData.maxQuantity,
          status: true,
          imageFile: formData.image || undefined,
          isDailyPrice: type === 'insurance' ? true : formData.isDailyPrice
        };

        const response = await createAdditionalService(createRequest);

        enqueueSnackbar(
          response.message ||
            intl.formatMessage({
              id:
                type === 'insurance'
                  ? 'INSURANCE.CREATE_SUCCESS'
                  : 'ADDITIONAL_SERVICES.CREATE_SUCCESS',
              defaultMessage:
                type === 'insurance' ? 'Insurance added successfully' : 'Service added successfully'
            }),
          { variant: 'success' }
        );
      }

      setFormData({
        nameEn: '',
        nameAr: '',
        nameTr: '',
        descriptionEn: '',
        descriptionAr: '',
        descriptionTr: '',
        defaultPrice: 0,
        specialPrice: 0,
        maxQuantity: 1,
        image: null,
        isDailyPrice: false
      });

      onSuccess();
      onClose();
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const axiosError = error as AxiosError<ResponseModel<never>>;
        enqueueSnackbar(
          axiosError.response?.data.message ||
            intl.formatMessage({
              id: isEditing
                ? type === 'insurance'
                  ? 'INSURANCE.UPDATE_ERROR'
                  : 'ADDITIONAL_SERVICES.UPDATE_ERROR'
                : type === 'insurance'
                  ? 'INSURANCE.CREATE_ERROR'
                  : 'ADDITIONAL_SERVICES.CREATE_ERROR',
              defaultMessage: isEditing
                ? type === 'insurance'
                  ? 'Error updating insurance'
                  : 'Error updating service'
                : type === 'insurance'
                  ? 'Error adding insurance'
                  : 'Error adding service'
            }),
          { variant: 'error' }
        );
      } else {
        enqueueSnackbar(intl.formatMessage({ id: 'SNACKBAR.DEFAULT_ERROR' }), {
          variant: 'error'
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose}>
      <ModalContent className="modal-center w-full max-w-[600px]">
        <ModalHeader className="justify-between border-b">
          <h2 className="modal-title">
            {isEditing ? (
              <FormattedMessage
                id={type === 'insurance' ? 'INSURANCE.EDIT' : 'ADDITIONAL_SERVICES.EDIT'}
                defaultMessage={type === 'insurance' ? 'Edit Insurance' : 'Edit Service'}
              />
            ) : (
              <FormattedMessage
                id={type === 'insurance' ? 'INSURANCE.ADD_NEW' : 'ADDITIONAL_SERVICES.ADD_NEW'}
                defaultMessage={type === 'insurance' ? 'Add New Insurance' : 'Add New Service'}
              />
            )}
          </h2>
          <button className="btn btn-sm btn-icon btn-light btn-clear" onClick={onClose}>
            <KeenIcon icon="cross" />
          </button>
        </ModalHeader>
        <ModalBody className="p-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-5">
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-3">
                  <FormattedMessage id="COMMON.TURKISH" defaultMessage="Turkish" />
                  <span className="text-red-500 ml-1">*</span>
                </h3>
                <div className="grid gap-3 grid-cols-2">
                  <div>
                    <label className="form-label mb-2">
                      <FormattedMessage id="COMMON.NAME" defaultMessage="Name" />
                    </label>
                    <input
                      placeholder={intl.formatMessage({
                        id:
                          type === 'insurance'
                            ? 'INSURANCE.FORM.NAME_PLACEHOLDER_TR'
                            : 'ADDITIONAL_SERVICES.FORM.NAME_PLACEHOLDER_TR',
                        defaultMessage:
                          type === 'insurance' ? 'Name (Turkish)' : 'Service Name (Turkish)'
                      })}
                      value={formData.nameTr}
                      onChange={(e) => setFormData((prev) => ({ ...prev, nameTr: e.target.value }))}
                      className="input"
                    />
                  </div>
                  <div>
                    <label className="form-label mb-2">
                      <FormattedMessage id="COMMON.DESCRIPTION" defaultMessage="Description" />
                    </label>
                    <textarea
                      className="input py-3"
                      rows={1}
                      value={formData.descriptionTr}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, descriptionTr: e.target.value }))
                      }
                      placeholder={intl.formatMessage({
                        id:
                          type === 'insurance'
                            ? 'INSURANCE.FORM.DESCRIPTION_PLACEHOLDER_TR'
                            : 'ADDITIONAL_SERVICES.FORM.DESCRIPTION_PLACEHOLDER_TR',
                        defaultMessage:
                          type === 'insurance'
                            ? 'Description (Turkish)'
                            : 'Service Description (Turkish)'
                      })}
                    />
                  </div>
                </div>
              </div>

              {/* Arabic Section */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-3">
                  <FormattedMessage id="COMMON.ARABIC" defaultMessage="Arabic" />
                  <span className="text-red-500 ml-1">*</span>
                </h3>
                <div className="grid gap-3 grid-cols-2">
                  <div>
                    <label className="form-label mb-2">
                      <FormattedMessage id="COMMON.NAME" defaultMessage="Name" />
                    </label>
                    <input
                      placeholder={intl.formatMessage({
                        id:
                          type === 'insurance'
                            ? 'INSURANCE.FORM.NAME_PLACEHOLDER_AR'
                            : 'ADDITIONAL_SERVICES.FORM.NAME_PLACEHOLDER_AR',
                        defaultMessage:
                          type === 'insurance' ? 'Name (Arabic)' : 'Service Name (Arabic)'
                      })}
                      value={formData.nameAr}
                      onChange={(e) => setFormData((prev) => ({ ...prev, nameAr: e.target.value }))}
                      className="input"
                    />
                  </div>
                  <div>
                    <label className="form-label mb-2">
                      <FormattedMessage id="COMMON.DESCRIPTION" defaultMessage="Description" />
                    </label>
                    <textarea
                      className="input py-3"
                      rows={1}
                      value={formData.descriptionAr}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, descriptionAr: e.target.value }))
                      }
                      placeholder={intl.formatMessage({
                        id:
                          type === 'insurance'
                            ? 'INSURANCE.FORM.DESCRIPTION_PLACEHOLDER_AR'
                            : 'ADDITIONAL_SERVICES.FORM.DESCRIPTION_PLACEHOLDER_AR',
                        defaultMessage:
                          type === 'insurance'
                            ? 'Description (Arabic)'
                            : 'Service Description (Arabic)'
                      })}
                    />
                  </div>
                </div>
              </div>

              {/* English Section */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-3">
                  <FormattedMessage id="COMMON.ENGLISH" defaultMessage="English" />
                  <span className="text-red-500 ml-1">*</span>
                </h3>
                <div className="grid gap-3 grid-cols-2">
                  <div>
                    <label className="form-label mb-2">
                      <FormattedMessage id="COMMON.NAME" defaultMessage="Name" />
                    </label>
                    <input
                      required
                      placeholder={intl.formatMessage({
                        id:
                          type === 'insurance'
                            ? 'INSURANCE.FORM.NAME_PLACEHOLDER_EN'
                            : 'ADDITIONAL_SERVICES.FORM.NAME_PLACEHOLDER_EN',
                        defaultMessage:
                          type === 'insurance' ? 'Name (English)' : 'Service Name (English)'
                      })}
                      value={formData.nameEn}
                      onChange={(e) => setFormData((prev) => ({ ...prev, nameEn: e.target.value }))}
                      className="input"
                    />
                  </div>
                  <div>
                    <label className="form-label mb-2">
                      <FormattedMessage id="COMMON.DESCRIPTION" defaultMessage="Description" />
                    </label>
                    <textarea
                      className="input py-3"
                      rows={1}
                      value={formData.descriptionEn}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, descriptionEn: e.target.value }))
                      }
                      placeholder={intl.formatMessage({
                        id:
                          type === 'insurance'
                            ? 'INSURANCE.FORM.DESCRIPTION_PLACEHOLDER_EN'
                            : 'ADDITIONAL_SERVICES.FORM.DESCRIPTION_PLACEHOLDER_EN',
                        defaultMessage:
                          type === 'insurance'
                            ? 'Description (English)'
                            : 'Service Description (English)'
                      })}
                    />
                  </div>
                </div>
              </div>

              <div className="grid lg:grid-cols-2 gap-5">
                <div>
                  <label className="form-label mb-2">
                    <FormattedMessage
                      id={
                        type === 'insurance'
                          ? 'INSURANCE.FORM.PRICE_PER_DAY'
                          : 'ADDITIONAL_SERVICES.FORM.PRICE_PER_DAY'
                      }
                      defaultMessage={
                        type === 'insurance' ? 'Price Per Day' : 'Service Price Per Day'
                      }
                    />
                    <span className="text-red-500 ml-1">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600">
                      $
                    </span>
                    <input
                      type="number"
                      required
                      min="0"
                      className={`input pl-8 ${priceError ? 'border-red-500' : ''}`}
                      value={formData.defaultPrice}
                      onChange={(e) => {
                        const value = parseFloat(e.target.value) || 0;
                        handleDefaultPriceChange(value);
                      }}
                      placeholder={intl.formatMessage({
                        id:
                          type === 'insurance'
                            ? 'INSURANCE.FORM.PRICE_PLACEHOLDER'
                            : 'ADDITIONAL_SERVICES.FORM.PRICE_PLACEHOLDER',
                        defaultMessage: '0.00'
                      })}
                    />
                  </div>
                </div>
                <div>
                  <label className="form-label mb-2">
                    <FormattedMessage
                      id={
                        type === 'insurance'
                          ? 'INSURANCE.FORM.SPECIAL_PRICE'
                          : 'ADDITIONAL_SERVICES.FORM.SPECIAL_PRICE'
                      }
                      defaultMessage={
                        type === 'insurance' ? 'Special Price' : 'Special Service Price'
                      }
                    />
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600">
                      $
                    </span>
                    <input
                      type="number"
                      min="0"
                      className={`input pl-8 ${priceError ? 'border-red-500' : ''}`}
                      value={formData.specialPrice}
                      onChange={(e) => {
                        const value = parseFloat(e.target.value) || 0;
                        handleSpecialPriceChange(value);
                      }}
                      placeholder={intl.formatMessage({
                        id:
                          type === 'insurance'
                            ? 'INSURANCE.FORM.PRICE_PLACEHOLDER'
                            : 'ADDITIONAL_SERVICES.FORM.PRICE_PLACEHOLDER',
                        defaultMessage: '0.00'
                      })}
                    />
                  </div>
                </div>
              </div>
              {priceError && <div className="text-red-500 text-sm mt-2">{priceError}</div>}
              <div>
                <label className="form-label mb-2">
                  <FormattedMessage
                    id={
                      type === 'insurance'
                        ? 'INSURANCE.FORM.MAX_QUANTITY'
                        : 'ADDITIONAL_SERVICES.FORM.MAX_QUANTITY'
                    }
                    defaultMessage={
                      type === 'insurance' ? 'Maximum Number' : 'Maximum Service Number'
                    }
                  />
                  <span className="text-red-500 ml-1">*</span>
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  className="input"
                  value={formData.maxQuantity}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      maxQuantity: parseInt(e.target.value) || 1
                    }))
                  }
                  placeholder={intl.formatMessage({
                    id:
                      type === 'insurance'
                        ? 'INSURANCE.FORM.QUANTITY_PLACEHOLDER'
                        : 'ADDITIONAL_SERVICES.FORM.QUANTITY_PLACEHOLDER',
                    defaultMessage: '1'
                  })}
                />
              </div>
              {type !== 'insurance' && (
                <div className="">
                  <label className="form-label mb-2 flex gap-2 items-center">
                    <div className="switch switch-sm">
                      <input
                        type="checkbox"
                        checked={formData.isDailyPrice}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            isDailyPrice: e.target.checked
                          }))
                        }
                      />
                    </div>
                    <FormattedMessage
                      id={'ADDITIONAL_SERVICES.FORM.IS_DAILY_PRICE'}
                      defaultMessage={'Is Daily Price'}
                    />
                  </label>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <button
                type="button"
                onClick={onClose}
                className="btn btn-light"
                disabled={isLoading}
              >
                <FormattedMessage id="COMMON.CANCEL" defaultMessage="Cancel" />
              </button>
              <button
                type="submit"
                className="bg-green-600 hover:bg-green-700 text-white px-6 w-40 py-2 rounded-lg font-medium text-sm disabled:bg-gray-400 disabled:cursor-not-allowed"
                disabled={
                  !formData.nameEn || formData.defaultPrice <= 0 || isLoading || !!priceError
                }
              >
                {isLoading && <KeenIcon icon="loading" className="animate-spin mr-2" />}
                {isEditing ? (
                  <FormattedMessage id="COMMON.UPDATE" defaultMessage="Update" />
                ) : (
                  <FormattedMessage id="COMMON.ADD" defaultMessage="Add" />
                )}
              </button>
            </div>
          </form>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
};

const AdditionalServiceList = ({ type = 'insurance' }: { type?: 'service' | 'insurance' }) => {
  const intl = useIntl();
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingAdditionalService, setEditingAdditionalService] =
    useState<AdditionalService | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const language = useCurrentLanguage();
  const dialogs = useDialogs();

  const getServiceName = useCallback((service: AdditionalService, locale: string) => {
    switch (locale) {
      case 'ar':
        return service.nameAr;
      case 'tr':
        return service.nameTr;
      default:
        return service.nameEn;
    }
  }, []);

  const getServiceDescription = useCallback((service: AdditionalService, locale: string) => {
    switch (locale) {
      case 'ar':
        return service.descriptionAr;
      case 'tr':
        return service.descriptionTr;
      default:
        return service.descriptionEn;
    }
  }, []);

  const handleEdit = useCallback((additionalService: AdditionalService) => {
    setEditingAdditionalService(additionalService);
    setShowAddModal(true);
  }, []);

  const handleDelete = useCallback(
    async (id: string) => {
      if (
        !(await dialogs.confirm(
          intl.formatMessage({
            id: 'ADDITIONAL_SERVICES.DELETE.MODAL_MESSAGE',
            defaultMessage:
              'Are you sure you want to delete this service? This action cannot be undone.'
          }),
          {
            title: intl.formatMessage({
              id: 'ADDITIONAL_SERVICES.DELETE.MODAL_TITLE',
              defaultMessage: 'Delete Service'
            }),
            okText: intl.formatMessage({ id: 'COMMON.DELETE' }),
            cancelText: intl.formatMessage({ id: 'COMMON.CANCEL' })
          }
        ))
      ) {
        return;
      }

      try {
        const response = await deleteAdditionalService(id);
        enqueueSnackbar(
          response.message ||
            intl.formatMessage({
              id:
                type === 'insurance'
                  ? 'INSURANCE.DELETE_SUCCESS'
                  : 'ADDITIONAL_SERVICES.DELETE_SUCCESS',
              defaultMessage:
                type === 'insurance'
                  ? 'Service deleted successfully'
                  : 'Service deleted successfully'
            }),
          { variant: 'success' }
        );

        // Trigger data refresh
        setRefreshTrigger((prev) => prev + 1);
      } catch (error) {
        if (axios.isAxiosError(error)) {
          const axiosError = error as AxiosError<ResponseModel<never>>;
          enqueueSnackbar(
            axiosError.response?.data.message ||
              intl.formatMessage({
                id:
                  type === 'insurance'
                    ? 'INSURANCE.DELETE_ERROR'
                    : 'ADDITIONAL_SERVICES.DELETE_ERROR',
                defaultMessage:
                  type === 'insurance' ? 'Error deleting service' : 'Error deleting service'
              }),
            { variant: 'error' }
          );
        } else {
          enqueueSnackbar(intl.formatMessage({ id: 'SNACKBAR.DEFAULT_ERROR' }), {
            variant: 'error'
          });
        }
      }
    },
    [dialogs, intl, type]
  );

  const handleModalClose = useCallback(() => {
    setShowAddModal(false);
    setEditingAdditionalService(null);
  }, []);

  const columns = useMemo<ColumnDef<AdditionalService>[]>(
    () => [
      {
        accessorFn: (row) => getServiceName(row, language.code),
        id: 'name',
        header: () => (
          <FormattedMessage
            id={type === 'insurance' ? 'INSURANCE.TABLE.NAME' : 'ADDITIONAL_SERVICES.TABLE.NAME'}
            defaultMessage={type === 'insurance' ? 'Name Insurance' : 'Name Services'}
          />
        ),
        enableSorting: true,
        cell: (info) => (
          <span className="text-gray-800 font-medium">
            {getServiceName(info.row.original, language.code)}
          </span>
        ),
        meta: {
          className: 'min-w-48'
        }
      },
      {
        accessorFn: (row) => getServiceDescription(row, language.code),
        id: 'description',
        header: () => (
          <FormattedMessage
            id={
              type === 'insurance'
                ? 'INSURANCE.TABLE.DESCRIPTION'
                : 'ADDITIONAL_SERVICES.TABLE.DESCRIPTION'
            }
            defaultMessage={type === 'insurance' ? 'Insurance Description' : 'Service Description'}
          />
        ),
        enableSorting: false,
        cell: (info) => (
          <span className="text-gray-600 text-sm">
            {getServiceDescription(info.row.original, language.code)}
          </span>
        ),
        meta: {
          className: 'min-w-64'
        }
      },
      {
        accessorFn: (row) => row.defaultPrice,
        id: 'price',
        header: () => (
          <FormattedMessage
            id={
              type === 'insurance'
                ? 'INSURANCE.TABLE.PRICE_PER_DAY'
                : 'ADDITIONAL_SERVICES.TABLE.PRICE'
            }
            defaultMessage={type === 'insurance' ? 'Price Day' : 'Price'}
          />
        ),
        enableSorting: true,
        cell: (info) => (
          <div className="flex items-center">
            <span className="text-gray-600 mr-1">$</span>
            <span className="text-gray-800 font-medium">
              {new Intl.NumberFormat('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
              }).format(info.row.original.defaultPrice)}
            </span>
          </div>
        ),
        meta: {
          className: 'min-w-24'
        }
      },
      {
        accessorFn: (row) => row.maxQuantity,
        id: 'maxQuantity',
        header: () => (
          <FormattedMessage
            id={
              type === 'insurance'
                ? 'INSURANCE.TABLE.MAX_QUANTITY'
                : 'ADDITIONAL_SERVICES.TABLE.MAX_QUANTITY'
            }
            defaultMessage={type === 'insurance' ? 'Maximum number' : 'Maximum number'}
          />
        ),
        enableSorting: true,
        cell: (info) => <span className="text-gray-800">{info.row.original.maxQuantity}</span>,
        meta: {
          className: 'min-w-32'
        }
      },
      {
        id: 'actions',
        header: () => <FormattedMessage id="COMMON.ACTION" defaultMessage="Action" />,
        enableSorting: false,
        cell: (info) => (
          <div className="flex gap-3">
            <button className="size-7.5" onClick={() => handleEdit(info.row.original)}>
              <img
                src={toAbsoluteUrl('/media/icons/edit.svg')}
                alt={intl.formatMessage({ id: 'COMMON.EDIT' })}
              />
            </button>
            <Menu>
              <MenuItem toggle="dropdown" trigger="click">
                <MenuToggle>
                  <KeenIcon className="text-xl" icon="dots-vertical" />
                </MenuToggle>
                <MenuSub className="menu-default">
                  <MenuItem
                    onClick={() => {
                      handleDelete(info.row.original.id);
                    }}
                  >
                    <MenuLink>
                      <MenuIcon>
                        <img
                          src={toAbsoluteUrl('/media/icons/delete-light.svg')}
                          alt={intl.formatMessage({ id: 'COMMON.DELETE' })}
                        />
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
        ),
        meta: {
          className: 'min-w-32'
        }
      }
    ],
    [intl, language.code, getServiceName, getServiceDescription, handleEdit, handleDelete, type]
  );

  const filters = useMemo(
    () => (searchQuery.trim().length > 2 ? [{ id: '__any', value: searchQuery }] : []),
    [searchQuery]
  );

  const onFetchData = useCallback(
    (params: any) => {
      return getAdditionalServices({
        type: type,
        page: params.pageIndex,
        size: params.pageSize,
        search: params.filters?.[0]?.value || '',
        sort: params.sorting?.[0]
          ? `${params.sorting[0].id},${params.sorting[0].desc ? 'desc' : 'asc'}`
          : 'updatedAt,asc'
      });
    },
    [type]
  );

  const handleAddSuccess = useCallback(() => {
    setRefreshTrigger((prev) => prev + 1);
  }, []);

  return (
    <>
      <div className="card">
        <div className="flex items-center justify-between p-6">
          <h2 className="text-xl font-semibold text-gray-800">
            <FormattedMessage
              id={type === 'insurance' ? 'INSURANCE.LIST.TITLE' : 'ADDITIONAL_SERVICES.LIST.TITLE'}
              defaultMessage={type === 'insurance' ? 'Insurance List' : 'Additional Services List'}
            />
          </h2>
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <KeenIcon style="duotone" icon="magnifier" />
              </div>
              <DebouncedSearchInput
                type="search"
                className="w-64 pl-10 pr-4 py-2 input text-sm border rounded-lg focus:outline-none focus:ring-1 focus:ring-info focus:border-info"
                placeholder={intl.formatMessage({
                  id:
                    type === 'insurance'
                      ? 'COMMON.SEARCH_INSURANCE'
                      : 'ADDITIONAL_SERVICES.SEARCH.PLACEHOLDER',
                  defaultMessage:
                    type === 'insurance' ? 'Search Insurance' : 'Search Additional Services'
                })}
                onDebounce={setSearchQuery}
              />
            </div>
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-green-600 hover:bg-green-700 text-white px-6 w-40 py-2 rounded-lg font-medium text-sm"
            >
              <FormattedMessage
                id={type === 'insurance' ? 'INSURANCE.ADD' : 'ADDITIONAL_SERVICES.ADD_NEW'}
                defaultMessage={type === 'insurance' ? 'Add' : 'Add New Service'}
              />
            </button>
          </div>
        </div>

        <DataGrid
          key={refreshTrigger}
          data={[]}
          columns={columns}
          serverSide={true}
          onFetchData={onFetchData}
          filters={filters}
        />
      </div>

      <AdditionalServiceModal
        open={showAddModal}
        onClose={handleModalClose}
        onSuccess={handleAddSuccess}
        editingAdditionalService={editingAdditionalService}
        type={type}
      />
    </>
  );
};

export { AdditionalServiceList };
