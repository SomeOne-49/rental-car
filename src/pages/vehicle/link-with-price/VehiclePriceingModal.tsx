import React, { useEffect, useState } from 'react';
import { Modal, Box, CircularProgress } from '@mui/material';
import { FormattedMessage, useIntl } from 'react-intl';
import { KeenIcon } from '@/components';
import { getRentalPolicies, getRentalPolicyById, RentalPolicy } from '@/api/reservations';
import { linkVehiclesToPolicy } from '@/api/cars';
import { enqueueSnackbar } from 'notistack';

interface VehiclePricingModalProps {
  open: boolean;
  vehicleId: string;
  rentalPolicyId?: string;
  vehiclePlate?: string;
  onClose: () => void;
  onSuccess?: () => void;
}

export function VehiclePricingModal({
  open,
  rentalPolicyId,
  vehicleId,
  vehiclePlate,
  onClose,
  onSuccess
}: VehiclePricingModalProps) {
  const intl = useIntl();
  const [policies, setPolicies] = useState<RentalPolicy[]>([]);
  const [selectedPolicyId, setSelectedPolicyId] = useState<string>(rentalPolicyId || '');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const modalStyle = {
    position: 'absolute' as const,
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    boxShadow: 24,
    p: 4,
    borderRadius: 2,
    maxHeight: '80vh',
    overflow: 'auto',
    display: 'flex',
    flexDirection: 'column' as const
  };

  // Sync selectedPolicyId with rentalPolicyId prop when modal opens
  useEffect(() => {
    if (open && rentalPolicyId) {
      setSelectedPolicyId(rentalPolicyId);
    }
  }, [open, rentalPolicyId]);

  // Load rental policies
  useEffect(() => {
    if (open) {
      setIsLoading(true);

      const fetchData = async () => {
        try {
          // Get policies list
          const policiesResponse = await getRentalPolicies({
            pageIndex: 0,
            pageSize: 50,
            filters: []
          });

          let finalPolicies = [...policiesResponse.data];

          // If we have a selected policy ID and it's not in the list, fetch it separately
          if (rentalPolicyId && !finalPolicies.find((p) => p.id === rentalPolicyId)) {
            try {
              const selectedPolicy = await getRentalPolicyById(rentalPolicyId);
              if (selectedPolicy) {
                finalPolicies = [selectedPolicy, ...finalPolicies];
              }
            } catch (error) {
              console.error('Error fetching selected policy:', error);
            }
          }

          setPolicies(finalPolicies);
        } catch (error) {
          console.error('Error fetching rental policies:', error);
          enqueueSnackbar(intl.formatMessage({ id: 'COMMON.ERROR' }), { variant: 'error' });
        } finally {
          setIsLoading(false);
        }
      };

      fetchData();
    }
  }, [open, intl, rentalPolicyId]);

  // Handle save
  const handleSave = async () => {
    if (!selectedPolicyId) {
      enqueueSnackbar(
        intl.formatMessage({
          id: 'VEHICLE.PRICING.SELECT_POLICY_ERROR',
          defaultMessage: 'Please select a pricing policy'
        }),
        { variant: 'warning' }
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await linkVehiclesToPolicy(selectedPolicyId, [vehicleId]);

      enqueueSnackbar(
        result.message ||
          intl.formatMessage({
            id: 'VEHICLE.PRICING.LINK_SUCCESS',
            defaultMessage: 'Vehicle linked to pricing policy successfully'
          }),
        { variant: 'success' }
      );

      onSuccess?.();
      onClose();
    } catch (error) {
      console.error('Error linking vehicle to policy:', error);
      enqueueSnackbar(
        intl.formatMessage({
          id: 'VEHICLE.PRICING.LINK_ERROR',
          defaultMessage: 'Error linking vehicle to pricing policy'
        }),
        { variant: 'error' }
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle modal close
  const handleModalClose = () => {
    if (!isSubmitting) {
      // Only reset selectedPolicyId if there's no initial rentalPolicyId
      // This allows the modal to remember the selection when reopened
      if (!rentalPolicyId) {
        setSelectedPolicyId('');
      }
      onClose();
    }
  };

  if (!open) return null;

  return (
    <Modal open={open} onClose={handleModalClose} disableEscapeKeyDown={isSubmitting}>
      <Box
        sx={modalStyle}
        className="bg-[--tw-page-bg] dark:bg-[--tw-page-bg-dark] w-[700px] max-w-[90vw]"
      >
        <div className="mb-4">
          <h2 className="text-xl font-semibold">
            <FormattedMessage
              id="VEHICLE.PRICING.MODAL_TITLE"
              defaultMessage="Link Vehicle to Pricing Policy"
            />
          </h2>
          {vehiclePlate && (
            <p className="text-gray-600 text-sm mt-1">
              <FormattedMessage
                id="VEHICLE.PRICING.VEHICLE_PLATE"
                defaultMessage="Vehicle: {plate}"
                values={{ plate: vehiclePlate }}
              />
            </p>
          )}
        </div>

        <div className="flex-1 mb-6 overflow-auto">
          {isLoading ? (
            <div className="flex justify-center items-center py-8">
              <CircularProgress />
            </div>
          ) : (
            <div className="space-y-3">
              <h3 className="text-lg font-medium mb-4">
                <FormattedMessage
                  id="VEHICLE.PRICING.SELECT_POLICY"
                  defaultMessage="Select Pricing Policy"
                />
              </h3>

              {policies.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <FormattedMessage
                    id="VEHICLE.PRICING.NO_POLICIES"
                    defaultMessage="No pricing policies available"
                  />
                </div>
              ) : (
                <div className="max-h-[540px] space-y-3 overflow-none">
                  {policies.map((policy) => (
                    <div
                      key={policy.id}
                      className={`border rounded-lg p-4 cursor-pointer transition-all ${
                        selectedPolicyId === policy.id
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                          : 'border-gray-300 hover:border-gray-500 hover:bg-gray-50 dark:hover:bg-gray-100'
                      }`}
                      onClick={() => setSelectedPolicyId(policy.id)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2 justify-between">
                            <h4 className="font-semibold text-lg">{policy.name}</h4>
                            {selectedPolicyId === policy.id && (
                              <KeenIcon icon="check-circle" className="text-blue-500" />
                            )}
                          </div>

                          {policy.description && (
                            <p className="text-gray-600 text-sm mb-3">{policy.description}</p>
                          )}

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                            <div>
                              <span className="font-medium text-gray-700">
                                <FormattedMessage
                                  id="VEHICLE.PRICING.MIN_RENTAL_PERIOD"
                                  defaultMessage="Min. Rental Period"
                                />
                                :
                              </span>
                              <p className="text-gray-900">
                                <FormattedMessage
                                  id="COMMON.DAYS"
                                  defaultMessage="1"
                                  values={{ count: policy.minimumRentalPeriod }}
                                />
                              </p>
                            </div>

                            <div>
                              <span className="font-medium text-gray-700">
                                <FormattedMessage
                                  id="VEHICLE.PRICING.DAILY_MIN_PRICE"
                                  defaultMessage="Daily Min. Price"
                                />
                                :
                              </span>
                              <p className="text-green-600 font-semibold">
                                ${policy.dailyMinimumPrice.toFixed(2)}
                              </p>
                            </div>

                            <div>
                              <span className="font-medium text-gray-700">
                                <FormattedMessage
                                  id="VEHICLE.PRICING.DAILY_MAX_PRICE"
                                  defaultMessage="Daily Max. Price"
                                />
                                :
                              </span>
                              <p className="text-green-600 font-semibold">
                                ${policy.dailyMaximumPrice.toFixed(2)}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex gap-3 justify-end pt-4 border-t">
          <button
            type="button"
            className="btn btn-outline btn-danger"
            onClick={handleModalClose}
            disabled={isSubmitting}
          >
            <FormattedMessage id="COMMON.CANCEL" defaultMessage="Cancel" />
          </button>

          <button
            type="button"
            className="btn btn-success"
            onClick={handleSave}
            disabled={isSubmitting || !selectedPolicyId || policies.length === 0}
          >
            {isSubmitting ? (
              <>
                <CircularProgress size={16} className="mr-2" />
                <FormattedMessage id="COMMON.SAVING" defaultMessage="Saving..." />
              </>
            ) : (
              <FormattedMessage id="COMMON.SAVE" defaultMessage="Save" />
            )}
          </button>
        </div>
      </Box>
    </Modal>
  );
}
