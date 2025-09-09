// src/pages/main/components/VehicleCard.tsx
import { FormattedMessage } from 'react-intl';
import { KeenIcon } from '@/components';
import { SearchVehicleDTO } from '@/api/cars';
import { toAbsoluteUrl } from '@/utils';

interface VehicleCardProps {
  vehicle: SearchVehicleDTO;
  onRentNow: () => void;
}

// Status colors from the project
const STATUS_COLORS = {
  available: '#50CD89', // Green
  in_maintenance: '#FFA800', // Orange
  unavailable: '#F1416C', // Red
  rented: '#3B82F6' // Blue
};

const STATUS_BG_COLORS = {
  available: '#EEFAF4',
  in_maintenance: '#FFF8EA',
  unavailable: '#FFF5F8',
  rented: '#EBF5FF'
};

const VehicleCard = ({ vehicle, onRentNow }: VehicleCardProps) => {
  // Determine status based on vehicle data
  const getVehicleStatus = () => {
    if (vehicle.status === 'available') return 'available';
    if (vehicle.status === 'inMaintenance') return 'in_maintenance';
    if (vehicle.status === 'unavailable') return 'unavailable';
    if (vehicle.status === 'inRent') return 'rented';
    return 'available'; // Default
  };

  const status = getVehicleStatus();
  const statusColor = STATUS_COLORS[status];
  const statusBgColor = STATUS_BG_COLORS[status];

  // Get status translation key
  const getStatusKey = () => {
    switch (status) {
      case 'available':
        return 'VEHICLE.STATUS.AVAILABLE';
      case 'in_maintenance':
        return 'MAIN.STATUS.MAINTENANCE';
      case 'unavailable':
        return 'VEHICLE.STATUS.UNAVAILABLE';
      case 'rented':
        return 'MAIN.STATUS.RENTED';
      default:
        return 'VEHICLE.STATUS.AVAILABLE';
    }
  };

  // Get price info based on rental type (default to daily)
  const minPrice = vehicle.dailyMinimumPrice;
  const maxPrice = vehicle.dailyMaximumPrice;
  const priceDisplay =
    minPrice && maxPrice
      ? `$${minPrice} - $${maxPrice}`
      : minPrice
        ? `$${minPrice}`
        : 'Price on request';

  return (
    <div className="card h-full">
      <div className="card-body p-0">
        {/* Vehicle Image */}
        <div className="relative mb-4">
          <img
            src={vehicle.image || toAbsoluteUrl('/media/car-placeholder.png')}
            alt={`${vehicle.brand} ${vehicle.model}`}
            className="w-full h-48 object-cover rounded-t-lg"
          />

          {/* Status Badge */}
          <div
            className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-medium"
            style={{
              backgroundColor: statusBgColor,
              color: statusColor
            }}
          >
            <FormattedMessage id={getStatusKey()} />
          </div>
        </div>

        <div className="px-6 pb-6">
          {/* Vehicle Type */}
          <div className="mb-2">
            <span className="text-xs font-medium text-primary uppercase">
              <FormattedMessage
                id={`VEHICLE.FORM.INFORMATION.CAR_TYPE.${vehicle.carType?.toUpperCase()}`}
                defaultMessage={vehicle.carType || 'COMFORT'}
              />
            </span>
          </div>

          {/* Vehicle Name */}
          <h3 className="text-lg font-semibold text-gray-900 mb-1">
            {vehicle.brand} {vehicle.model}
          </h3>

          {/* Price */}
          <div className="flex items-center justify-between mb-4">
            <div className="text-right">
              <span className="text-2xl font-bold text-gray-900">{priceDisplay}</span>
              <span className="text-sm text-gray-500 ml-1">
                / <FormattedMessage id="MAIN.VEHICLE.DAY" defaultMessage="day" />
              </span>
            </div>
          </div>

          {/* Vehicle Features */}
          <div className="flex items-center justify-between mb-6 text-sm text-gray-600">
            {/* Transmission */}
            <div className="flex items-center gap-1">
              <KeenIcon icon="gear" className="text-primary" />
              <span>
                <FormattedMessage
                  id={`VEHICLE.FORM.INFORMATION.GEAR.${vehicle.gearType?.toUpperCase()}`}
                  defaultMessage={vehicle.gearType || 'Automatic'}
                />
              </span>
            </div>

            {/* Fuel Type */}
            <div className="flex items-center gap-1">
              <KeenIcon icon="oil" className="text-primary" />
              <span>
                <FormattedMessage
                  id={`VEHICLE.FORM.INFORMATION.FUEL_TYPE.${vehicle.fuelType?.toUpperCase()}`}
                  defaultMessage={vehicle.fuelType || 'Benzin'}
                />
              </span>
            </div>

            {/* Seats */}
            <div className="flex items-center gap-1">
              <KeenIcon icon="people" className="text-primary" />
              <span>
                {vehicle.numberOfSeats || 5}
                <FormattedMessage id="MAIN.VEHICLE.SEATS" defaultMessage=" seats" />
              </span>
            </div>
          </div>

          {/* Rent Now Button */}
          <button
            onClick={onRentNow}
            disabled={status === 'unavailable' || status === 'in_maintenance'}
            className="btn btn-primary w-full"
          >
            <FormattedMessage id="MAIN.VEHICLE.RENT_NOW" defaultMessage="Rent Now" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default VehicleCard;
