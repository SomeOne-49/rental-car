// ViolationsMaintenancesSection.tsx
import { MaintenanceDTO, ViolationDTO } from '@/api/cars';
import { axios } from '@/api/axios';
import { PaginatedResponseModel } from '@/api/response';
import { useFormikContext } from 'formik';
import { FormattedMessage, useIntl } from 'react-intl';
import React, { useEffect, useState } from 'react';

interface SelectableItemProps {
  item: ViolationDTO | MaintenanceDTO;
  isSelected: boolean;
  onToggle: (item: ViolationDTO | MaintenanceDTO) => void;
  type: 'violations' | 'maintenances';
}

const SelectableItem: React.FC<SelectableItemProps> = ({ item, isSelected, onToggle, type }) => {
  const intl = useIntl();

  const getTitle = () => {
    if (type === 'maintenances') {
      return (item as MaintenanceDTO).typeTitle || item.type;
    }
    return (item as ViolationDTO).typeTitle || item.type;
  };

  const getDescription = () => {
    if (type === 'maintenances') {
      return (item as MaintenanceDTO).supplier;
    }
    return (item as ViolationDTO).description;
  };

  const getDisplayDate = () => {
    if (type === 'maintenances') {
      return (item as MaintenanceDTO).startDate;
    }
    return (item as ViolationDTO).date;
  };

  return (
    <div
      className={`card p-4 cursor-pointer transition-all duration-200 ${
        isSelected
          ? 'border-2 border-primary bg-primary/5'
          : 'border border-gray-300 hover:border-gray-400'
      }`}
      onClick={() => onToggle(item)}
    >
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <h5 className="font-semibold text-gray-900 mb-1">{getTitle()}</h5>
          <p className="text-sm text-gray-600 mb-2">{getDescription()}</p>
          <div className="flex justify-between items-center">
            <span className="text-xs text-gray-500">
              {new Date(getDisplayDate()).toLocaleDateString()}
            </span>

            <span className="font-bold text-primary">
              {intl.formatNumber(item.amount, {
                style: 'currency',
                currency: 'TRY'
              })}
            </span>
          </div>
        </div>
        <div
          className={`ml-3 w-5 h-5 rounded-full border-2 flex items-center justify-center ${
            isSelected ? 'border-primary bg-primary' : 'border-gray-300'
          }`}
        >
          {isSelected && <div className="w-2 h-2 bg-white rounded-full"></div>}
        </div>
      </div>
    </div>
  );
};

interface ViolationsSectionProps {
  reservationId: string;
}

export const ViolationsSection: React.FC<ViolationsSectionProps> = ({ reservationId }) => {
  const { values, setFieldValue } = useFormikContext<any>();
  const [violations, setViolations] = useState<ViolationDTO[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchViolations = async () => {
      setLoading(true);
      try {
        const response = await axios.get<PaginatedResponseModel<ViolationDTO>>(
          `/api/violations/get-by-reservation-id/${reservationId}`,
          {
            params: {
              page: 0,
              size: 100
            }
          }
        );

        setViolations(response.data.result.content);
      } catch (error) {
        console.error('Failed to fetch violations:', error);
      } finally {
        setLoading(false);
      }
    };

    if (reservationId) {
      fetchViolations();
    }
  }, [reservationId]);

  const handleToggleViolation = (violation: ViolationDTO | MaintenanceDTO) => {
    if (!('typeTitle' in violation)) return;

    const selectedViolations = values.selectedViolations || [];
    const isSelected = selectedViolations.some((v: ViolationDTO) => v.id === violation.id);

    let newSelected;
    if (isSelected) {
      newSelected = selectedViolations.filter((v: ViolationDTO) => v.id !== violation.id);
    } else {
      newSelected = [...selectedViolations, violation as ViolationDTO];
    }

    setFieldValue('selectedViolations', newSelected);
  };

  return (
    <div className="mb-6">
      <h5 className="text-lg font-semibold mb-3">
        <FormattedMessage id="RESERVATION.DROPOFF.VIOLATIONS" defaultMessage="Violations" />
      </h5>

      {loading ? (
        <div className="text-center py-4">
          <FormattedMessage id="COMMON.LOADING" defaultMessage="Loading..." />
        </div>
      ) : violations.length === 0 ? (
        <div>
          <div className="text-center py-4">
            <FormattedMessage
              id="RESERVATION.DROPOFF.NO_VIOLATIONS"
              defaultMessage="There are no violations related to this reservation to display."
            />
          </div>
        </div>
      ) : (
        <div className="grid gap-3">
          {violations.map((violation) => (
            <SelectableItem
              key={violation.id}
              item={violation}
              isSelected={
                values.selectedViolations?.some((v: ViolationDTO) => v.id === violation.id) || false
              }
              onToggle={handleToggleViolation}
              type="violations"
            />
          ))}
        </div>
      )}
    </div>
  );
};

interface MaintenancesSectionProps {
  reservationId: string;
}

export const MaintenancesSection: React.FC<MaintenancesSectionProps> = ({ reservationId }) => {
  const { values, setFieldValue } = useFormikContext<any>();
  const [maintenances, setMaintenances] = useState<MaintenanceDTO[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchMaintenances = async () => {
      setLoading(true);
      try {
        const response = await axios.get<PaginatedResponseModel<any>>(
          `/api/maintenances/get-by-reservation-id/${reservationId}`,
          {
            params: {
              page: 0,
              size: 100
            }
          }
        );

        const mappedMaintenances: MaintenanceDTO[] = response.data.result.content.map(
          (item: any) => ({
            id: item.id,
            type: item.type,
            typeTitle: item.typeTitle,
            description: item.description,
            supplier: item.supplier,
            startDate: item.startDate,
            endDate: item.endDate,
            status: item.status,
            amount: item.amount || 0,
            vehicleId: item.vehicleId,
            vehiclePlate: item.vehiclePlate,
            vehicleImage: item.vehicleImage,
            vehicleBrand: item.vehicleBrand || '',
            vehicleModel: item.vehicleModel || '',
            userId: item.userId,
            reservationId: reservationId,
            customerId: item.customerId || ''
          })
        );

        setMaintenances(mappedMaintenances);
      } catch (error) {
        console.error('Failed to fetch maintenances:', error);
      } finally {
        setLoading(false);
      }
    };

    if (reservationId) {
      fetchMaintenances();
    }
  }, [reservationId]);

  const handleToggleMaintenance = (maintenance: ViolationDTO | MaintenanceDTO) => {
    if (!('supplier' in maintenance)) return;

    const selectedMaintenances = values.selectedMaintenances || [];
    const isSelected = selectedMaintenances.some((m: MaintenanceDTO) => m.id === maintenance.id);

    let newSelected;
    if (isSelected) {
      newSelected = selectedMaintenances.filter((m: MaintenanceDTO) => m.id !== maintenance.id);
    } else {
      newSelected = [...selectedMaintenances, maintenance as MaintenanceDTO];
    }

    setFieldValue('selectedMaintenances', newSelected);
  };

  return (
    <div className="mb-6">
      <h5 className="text-lg font-semibold mb-3">
        <FormattedMessage id="RESERVATION.DROPOFF.MAINTENANCES" defaultMessage="Maintenances" />
      </h5>

      {loading ? (
        <div className="text-center py-4">
          <FormattedMessage id="COMMON.LOADING" defaultMessage="Loading..." />
        </div>
      ) : maintenances.length === 0 ? (
        <div className="text-center py-4">
          <FormattedMessage
            id="RESERVATION.DROPOFF.NO_MAINTENANCES"
            defaultMessage="There are no maintenance related to this reservation to display."
          />
        </div>
      ) : (
        <div className="grid gap-3">
          {maintenances.map((maintenance) => (
            <SelectableItem
              key={maintenance.id}
              item={maintenance}
              isSelected={
                values.selectedMaintenances?.some((m: MaintenanceDTO) => m.id === maintenance.id) ||
                false
              }
              onToggle={handleToggleMaintenance}
              type="maintenances"
            />
          ))}
        </div>
      )}
    </div>
  );
};
