// src/pages/main/components/VehicleCard.tsx
import { FormattedMessage } from 'react-intl';
import { KeenIcon } from '@/components';
import { SearchVehicleDTO } from '@/api/cars';
import { GearIcon } from '@/pages/vehicle/blocks/svg';
import { FuelIcon } from 'lucide-react';
import { DownloadableImage } from '@/components/DownloadableImage';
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
          <div className="h-48 overflow-hidden">
            {vehicle.image ? (
              <DownloadableImage
                src={vehicle.image}
                className="w-full h-full object-cover rounded-lg absolute top-0 left-0"
              />
            ) : (
              <img
                src={toAbsoluteUrl('/media/images/car-placeholder.jpg')}
                className="w-full h-full object-cover rounded-lg absolute top-0 left-0"
              />
            )}
          </div>

          {/* Status Badge */}
          <div
            className="absolute top-3 left-3 px-3 py-1 rounded-xl font-medium"
            style={{
              backgroundColor: statusBgColor,
              color: statusColor
            }}
          >
            <FormattedMessage id={getStatusKey()} />
          </div>
        </div>

        <div className="px-6 pb-6">
          <div className="flex justify-between items-center mb-2 gap-4">
            <div className="flex gap-1 flex-col">
              {/* Vehicle Type */}
              <div className="">
                <span className="text-xs font-medium text-blue-500 uppercase">
                  <FormattedMessage
                    id={`VEHICLE.FORM.INFORMATION.CAR_TYPE.${vehicle.carType?.toUpperCase()}`}
                    defaultMessage={vehicle.carType || ''}
                  />
                </span>
              </div>

              {/* Vehicle Name */}
              <h3
                className="font-semibold text-gray-900 line-clamp-1"
                title={`${vehicle.brand} | ${vehicle.model}`}
              >
                {vehicle.brand} | {vehicle.model}
              </h3>
            </div>
            {/* Price */}
            <div className="flex items-center justify-between shrink-0">
              <div className="text-right">
                <span className="text-xl font-bold text-gray-900">{priceDisplay}</span>
                <span className="text-sm text-gray-500 ms-1">
                  / <FormattedMessage id="MAIN.VEHICLE.DAY" defaultMessage="day" />
                </span>
              </div>
            </div>
          </div>

          {/* Vehicle Features */}
          <div className="grid grid-cols-3 mb-4 text-sm text-gray-600 border-t pt-2 gap-3 border-gray-500">
            {/* Transmission */}
            <div className="flex items-center gap-1 border-e border-gray-500 pe-2 justify-center">
              <GearIcon size={22} />
              <span className="line-clamp-1">
                <FormattedMessage
                  id={`VEHICLE.FORM.INFORMATION.GEAR.${vehicle.gear?.toUpperCase()}`}
                  defaultMessage={vehicle.gear || 'Automatic'}
                />
              </span>
            </div>

            {/* Fuel Type */}
            <div className="flex items-center gap-1 border-e border-gray-500 pe-2 justify-center">
              <FuelIcon size={22} />
              <span className="line-clamp-1">
                <FormattedMessage
                  id={`VEHICLE.FORM.INFORMATION.FUEL_TYPE.${vehicle.fuelType?.toUpperCase()}`}
                  defaultMessage={vehicle.fuelType || 'Benzin'}
                />
              </span>
            </div>

            {/* Seats */}
            <div className="flex items-center gap-1 justify-center">
              <KeenIcon icon="people" className="text-[22px]" />
              <span className="line-clamp-1">
                {vehicle.numberOfSeats || 5}
                <FormattedMessage id="MAIN.VEHICLE.SEATS" defaultMessage=" seats" />
              </span>
            </div>
          </div>

          {/* Rent Now Button */}
          <button
            onClick={onRentNow}
            disabled={status === 'unavailable' || status === 'in_maintenance'}
            className="btn bg-blue-500 justify-center text-white text-lg btn-lg w-full"
          >
            <FormattedMessage id="MAIN.VEHICLE.RENT_NOW" defaultMessage="Rent Now" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default VehicleCard;
