// src/pages/main/components/VehicleStatsCards.tsx
import { FormattedMessage } from 'react-intl';
import { KeenIcon } from '@/components';

interface VehicleStats {
  totalVehicles: number;
  availableVehicles: number;
  rentedVehicles: number;
  inMaintenanceVehicles: number;
}

interface VehicleStatsCardsProps {
  stats: VehicleStats;
}

const VehicleStatsCards = ({ stats }: VehicleStatsCardsProps) => {
  const statCards = [
    {
      title: 'MAIN.STATS.TOTAL_VEHICLES',
      value: stats.totalVehicles,
      icon: 'car',
      bgColor: 'bg-primary',
      iconColor: 'text-white'
    },
    {
      title: 'MAIN.STATS.AVAILABLE',
      value: stats.availableVehicles,
      icon: 'check-circle',
      bgColor: 'bg-success',
      iconColor: 'text-white'
    },
    {
      title: 'MAIN.STATS.RENTED',
      value: stats.rentedVehicles,
      icon: 'user',
      bgColor: 'bg-info',
      iconColor: 'text-white'
    },
    {
      title: 'MAIN.STATS.IN_MAINTENANCE',
      value: stats.inMaintenanceVehicles,
      icon: 'setting-2',
      bgColor: 'bg-warning',
      iconColor: 'text-white'
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-7.5">
      {statCards.map((card, index) => (
        <div key={index} className="card h-full">
          <div className="card-body">
            <div className="flex items-center justify-between">
              <div className="flex flex-col gap-2">
                <span className="text-2xl font-semibold text-gray-900">
                  {card.value.toLocaleString()}
                </span>
                <span className="text-sm font-medium text-gray-600">
                  <FormattedMessage id={card.title} />
                </span>
              </div>
              <div
                className={`flex items-center justify-center w-12 h-12 rounded-lg ${card.bgColor}`}
              >
                <KeenIcon icon={card.icon} className={`text-xl ${card.iconColor}`} />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default VehicleStatsCards;
