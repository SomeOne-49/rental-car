import React, { useState, useEffect } from 'react';
import { Modal, Box } from '@mui/material';
import { FormattedMessage, useIntl } from 'react-intl';
import { X } from 'lucide-react';
import { ReservationFilters } from '@/hooks/useReservationFilters';

interface ReservationFilterModalProps {
  open: boolean;
  onClose: () => void;
  filters: ReservationFilters;
  onApplyFilters: (filters: ReservationFilters) => void;
  onResetFilters: () => void;
}

const RESERVATION_STATUSES = [
  { value: '', label: 'COMMON.ALL' },
  { value: 'UNCONFIRMED', label: 'RESERVATIONS.RESERVATION_STATUS.UNCONFIRMED' },
  { value: 'CONFIRMED', label: 'RESERVATIONS.RESERVATION_STATUS.CONFIRMED' },
  { value: 'INPROGRESS', label: 'RESERVATIONS.RESERVATION_STATUS.INPROGRESS' },
  { value: 'CANCELED', label: 'RESERVATIONS.RESERVATION_STATUS.CANCELED' },
  { value: 'COMPLETED', label: 'RESERVATIONS.RESERVATION_STATUS.COMPLETED' }
];

const ReservationFilterModal: React.FC<ReservationFilterModalProps> = ({
  open,
  onClose,
  filters,
  onApplyFilters,
  onResetFilters
}) => {
  const intl = useIntl();
  const [localFilters, setLocalFilters] = useState<ReservationFilters>(filters);

  // Update local filters when props change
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

  const handleFilterChange = (key: keyof ReservationFilters, value: string) => {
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
    setLocalFilters(filters); // Reset to original filters
    onClose();
  };

  return (
    <Modal open={open} onClose={handleClose}>
      <Box sx={modalStyle}>
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h3 className="text-lg font-semibold text-gray-900">
            <FormattedMessage id="RESERVATION.FILTERS.TITLE" defaultMessage="Filter Reservations" />
          </h3>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 p-1"
            type="button"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          {/* Status Filter */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              <FormattedMessage id="RESERVATIONS.COLUMN.STATUS" />
            </label>
            <select
              value={localFilters.status || ''}
              onChange={(e) => handleFilterChange('status', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-info focus:border-info"
            >
              {RESERVATION_STATUSES.map((status) => (
                <option key={status.value} value={status.value}>
                  {intl.formatMessage({ id: status.label, defaultMessage: status.label })}
                </option>
              ))}
            </select>
          </div>

          {/* Pickup Date Range */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              <FormattedMessage
                id="RESERVATION.FILTERS.PICKUP_DATE_RANGE"
                defaultMessage="Pickup Date Range"
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">
                  <FormattedMessage id="COMMON.FROM" defaultMessage="From" />
                </label>
                <input
                  type="date"
                  value={localFilters.pickUpDateFrom || ''}
                  onChange={(e) => handleFilterChange('pickUpDateFrom', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-info focus:border-info"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">
                  <FormattedMessage id="COMMON.TO" defaultMessage="To" />
                </label>
                <input
                  type="date"
                  value={localFilters.pickUpDateTo || ''}
                  onChange={(e) => handleFilterChange('pickUpDateTo', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-info focus:border-info"
                />
              </div>
            </div>
          </div>

          {/* Dropoff Date Range */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              <FormattedMessage
                id="RESERVATION.FILTERS.DROPOFF_DATE_RANGE"
                defaultMessage="Drop-off Date Range"
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">
                  <FormattedMessage id="COMMON.FROM" defaultMessage="From" />
                </label>
                <input
                  type="date"
                  value={localFilters.dropOffDateFrom || ''}
                  onChange={(e) => handleFilterChange('dropOffDateFrom', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-info focus:border-info"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">
                  <FormattedMessage id="COMMON.TO" defaultMessage="To" />
                </label>
                <input
                  type="date"
                  value={localFilters.dropOffDateTo || ''}
                  onChange={(e) => handleFilterChange('dropOffDateTo', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-info focus:border-info"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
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
              <FormattedMessage id="COMMON.CANCEL" />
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

export default ReservationFilterModal;
