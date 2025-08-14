import { FormattedMessage } from 'react-intl';
import { Modal, Box } from '@mui/material';
import { VehicleLinking } from './VehicleLinking';

// Types and interfaces
interface VehicleLinkingModalProps {
  open: boolean;
  rentalPolicyId: string;
  policyName?: string;
  onClose: () => void;
  onSuccess: () => void;
}

// Main Modal Component
export function VehicleLinkingModal({
  open,
  rentalPolicyId,
  policyName,
  onClose,
  onSuccess
}: VehicleLinkingModalProps) {
  const modalStyle = {
    position: 'absolute' as const,
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    boxShadow: 24,
    p: 4,
    borderRadius: 2,
    maxHeight: '90vh',
    height: '90vh',
    overflow: 'auto',
    display: 'flex',
    flexDirection: 'column' as const
  };

  // Handle modal close
  const handleModalClose = (_e: any, _r: string) => {
    onClose();
  };

  if (!open) return null;

  return (
    <Modal open={open} onClose={handleModalClose} disableEscapeKeyDown>
      <Box
        sx={modalStyle}
        className="bg-[--tw-page-bg] dark:bg-[--tw-page-bg-dark] w-[900px] max-w-[900px]"
      >
        <div className="mb-4">
          <h2 className="text-xl font-semibold">
            <FormattedMessage
              id="VEHICLE_LINKING.MANAGE_VEHICLES"
              defaultMessage="Manage Linked Vehicles"
            />
          </h2>
          {policyName && (
            <p className="text-gray-600 text-sm mt-1">
              <FormattedMessage
                id="VEHICLE_LINKING.POLICY_NAME"
                defaultMessage="Policy: {policyName}"
                values={{ policyName }}
              />
            </p>
          )}
        </div>

        <VehicleLinking rentalPolicyId={rentalPolicyId} onClose={onClose} onSuccess={onSuccess} />
      </Box>
    </Modal>
  );
}
