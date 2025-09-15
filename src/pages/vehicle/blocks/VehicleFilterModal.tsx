import React, { useEffect, useState } from 'react';
import { Modal, Box } from '@mui/material';
import { FormattedMessage, useIntl } from 'react-intl';
import { X } from 'lucide-react';
import { VehicleFilters } from '@/hooks/useVehicleFilters';

interface VehicleFilterModalProps {
  open: boolean;
  onClose: () => void;
  filters: VehicleFilters;
  onApplyFilters: (filters: VehicleFilters) => void;
  onResetFilters: () => void;
}

const VEHICLE_STATUSES = [
  { value: '', label: 'COMMON.ALL' },
  { value: 'available', label: 'VEHICLE.STATUS.AVAILABLE' },
  { value: 'unavailable', label: 'VEHICLE.STATUS.UNAVAILABLE' },
  { value: 'in_maintenance', label: 'VEHICLE.STATUS.MAINTENANCE' },
  { value: 'rented', label: 'MAIN.STATUS.RENTED' }
];

const VehicleFilterModal: React.FC<VehicleFilterModalProps> = ({
  open,
  onClose,
  filters,
  onApplyFilters,
  onResetFilters
}) => {
  const intl = useIntl();
  const [localFilters, setLocalFilters] = useState<VehicleFilters>(filters);

  useEffect(() => {
    setLocalFilters(filters);
  }, [filters]);

  const modalStyle = {
    position: 'absolute' as const,
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: 500,
    bgcolor: 'background.paper',
    borderRadius: 2,
    boxShadow: 24,
    p: 0,
    outline: 'none'
  };

  const handleFilterChange = (key: keyof VehicleFilters, value: string) => {
    setLocalFilters((prev) => ({
      ...prev,
      [key]: value
    }));
  };

  const handleApply = () => {
    onApplyFilters(localFilters);
    onClose();
  };

  const handleReset = () => {
    setLocalFilters({});
    // onResetFilters();
    // onClose();
  };

  const handleClose = () => {
    setLocalFilters(filters);
    onClose();
  };

  return (
    <Modal open={open} onClose={handleClose}>
      <Box sx={modalStyle}>
        <div className="flex items-center justify-between p-6 border-b">
          <h3 className="text-lg font-semibold text-gray-900">
            <FormattedMessage id="VEHICLE.FILTERS.TITLE" defaultMessage="Filter Vehicles" />
          </h3>
          <button onClick={handleClose} className="text-gray-400 hover:text-gray-600 p-1" type="button">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              <FormattedMessage id="VEHICLE.STATUS" defaultMessage="Status" />
            </label>
            <select
              value={localFilters.status || ''}
              onChange={(e) => handleFilterChange('status', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-info focus:border-info"
            >
              {VEHICLE_STATUSES.map((status) => (
                <option key={status.value} value={status.value}>
                  {intl.formatMessage({ id: status.label, defaultMessage: status.label })}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between p-6 border-t bg-gray-50">
          <button
            onClick={handleReset}
            className="px-4 py-2 text-gray-600 hover:text-gray-800 font-medium"
            type="button"
          >
            <FormattedMessage id="COMMON.RESET" defaultMessage="Reset" />
          </button>

          <div className="flex gap-3">
            <button
              onClick={handleClose}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 font-medium"
              type="button"
            >
              <FormattedMessage id="COMMON.CANCEL" defaultMessage="Cancel" />
            </button>
            <button
              onClick={handleApply}
              className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-700 font-medium"
              type="button"
            >
              <FormattedMessage id="COMMON.APPLY" defaultMessage="Apply" />
            </button>
          </div>
        </div>
      </Box>
    </Modal>
  );
};

export default VehicleFilterModal;
