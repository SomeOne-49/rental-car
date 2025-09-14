// src/pages/main/components/VehicleStatsCards.tsx
import { FormattedMessage } from 'react-intl';
import { KeenIcon } from '@/components';

interface VehicleStats {
  totalVehicles: number;
  availableVehicles: number;
  rentedVehicles: number;
  inMaintenanceVehicles: number;
  unavailableVehicles: number;
}

interface VehicleStatsCardsProps {
  stats: VehicleStats;
}

const VehicleStatsCards = ({ stats }: VehicleStatsCardsProps) => {
  const statsConfig = [
    {
      key: 'total',
      value: stats.totalVehicles,
      label: 'MAIN.STATS.TOTAL_VEHICLES',
      defaultLabel: 'Total Vehicles',
      icon: 'element-11',
      bgColor: 'bg-blue-500',
      textColor: 'white'
    },
    {
      key: 'available',
      value: stats.availableVehicles,
      label: 'MAIN.STATS.AVAILABLE',
      defaultLabel: 'Available',
      icon: 'car',
      bgColor: 'bg-white',
      textColor: 'text-gray-700',
      iconColor: 'text-gray-500'
    },
    {
      key: 'rented',
      value: stats.rentedVehicles,
      label: 'MAIN.STATS.RENTED',
      defaultLabel: 'Rented',
      icon: 'car',
      bgColor: 'bg-white',
      textColor: 'text-gray-700',
      iconColor: 'text-green-500'
    },
    {
      key: 'vehicles',
      value: stats.unavailableVehicles,
      label: 'VEHICLE.LIST.TITLE',
      defaultLabel: 'Vehicles',
      icon: 'car',
      bgColor: 'bg-white',
      textColor: 'text-gray-700',
      iconColor: 'text-purple-500'
    },
    {
      key: 'maintenance',
      value: stats.inMaintenanceVehicles,
      label: 'MAIN.STATS.IN_MAINTENANCE',
      defaultLabel: 'In Maintenance',
      icon: 'car',
      bgColor: 'bg-white',
      textColor: 'text-gray-700',
      iconColor: 'text-orange-500'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
      {statsConfig.map((stat) => (
        <div
          key={stat.key}
          className={`card ${stat.key === 'total' && 'bg-blue-500 text-white'}`}
        >
          <div className="card-body p-5 flex gap-5">
            <div className="flex items-center justify-between mb-3 shrink-0">
              <div className={`size-10 grid place-content-center rounded-lg`}>
                <KeenIcon icon={stat.icon} className={` text-2xl ${stat.iconColor}`} />
              </div>
            </div>
            <div>
              <div className={`text-2xl font-bold ${stat.textColor} mb-1`}>
                {stat.value.toLocaleString()}
              </div>
              <div className={`text-sm`}>
                <FormattedMessage id={stat.label} defaultMessage={stat.defaultLabel} />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default VehicleStatsCards;
