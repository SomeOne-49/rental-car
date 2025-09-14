import { VehicleDTO } from '@/api/cars';
import { DownloadableImage } from '@/components/DownloadableImage';
import { KeenIcon } from '@/components/keenicons';
import { CarPlate } from '@/pages/dashboards/blocks/CarPlate';
import { GearIcon } from '@/pages/vehicle/blocks/svg';
import { FuelIcon } from 'lucide-react';
import { FormattedMessage } from 'react-intl';

const ReservationVehicleInfo = ({
  vehicle,
  typeOfRent,
  dailyRate,
  showDetails = true
}: {
  vehicle: VehicleDTO;
  typeOfRent: string;
  dailyRate: number;
  showDetails?: boolean;
}) => (
  <div className="card px-5 py-4">
    <div className="card-body p-0">
      {/* Country Badge and Device ID */}
      <div className="flex items-center justify-between gap-4 mb-4">
        <CarPlate plate={vehicle?.plate || 'NA'} />
        <span className="inline-flex items-center justify-center px-6 py-3 rounded-md text-xs font-bold bg-black text-white">
          <FormattedMessage id={`RESERVATIONS.TYPE_OF_RENT.${typeOfRent}`} />
        </span>
      </div>

      {/* Vehicle Image */}
      <div className="w-full pt-[50%] relative mb-4">
        {vehicle?.image ? (
          <DownloadableImage
            src={vehicle.image}
            className="w-full h-full object-cover rounded-lg absolute top-0 left-0"
          />
        ) : (
          <img
            src="/public/media/images/car-placeholder.jpg"
            className="w-full h-full object-cover rounded-lg absolute top-0 left-0"
          />
        )}
      </div>

      {/* Vehicle Details */}
      {showDetails && (
        <div className="flex justify-between items-center mb-2">
          <div className="flex gap-1 flex-col">
            <div className="text-xs text-blue-500 uppercase font-semibold mb-1">
              {vehicle?.carType}
            </div>
            <h3 className="text-lg font-bold text-gray-900">
              {vehicle?.brand} / {vehicle?.model}
            </h3>
          </div>
          <div className="text-2xl font-bold text-gray-900">
            ${dailyRate}
            <span className="text-sm text-gray-500 font-normal ms-1">
              / <FormattedMessage id="RESERVATION.CUSTOMER_DETAIL.DAY" />
            </span>
          </div>
        </div>
      )}
      <div>
        {/* Vehicle Features */}
        <div className="grid grid-cols-3 text-sm text-gray-600 border-t pt-2 gap-3 border-gray-500">
          {/* Transmission */}
          <div className="flex items-center gap-1 border-e border-gray-500 pe-2 justify-center">
            <GearIcon size={22} />
            <span className="line-clamp-1">
              <FormattedMessage
                id={`VEHICLE.FORM.INFORMATION.GEAR.${vehicle?.gear?.toUpperCase()}`}
                defaultMessage={vehicle?.gear || 'Automatic'}
              />
            </span>
          </div>

          {/* Fuel Type */}
          <div className="flex items-center gap-1 border-e border-gray-500 pe-2 justify-center">
            <FuelIcon size={22} />
            <span className="line-clamp-1">
              <FormattedMessage
                id={`VEHICLE.FORM.INFORMATION.FUEL_TYPE.${vehicle?.fuelType?.toUpperCase()}`}
                defaultMessage={vehicle?.fuelType || 'Benzin'}
              />
            </span>
          </div>

          {/* Seats */}
          <div className="flex items-center gap-1 justify-center">
            <KeenIcon icon="people" className="text-[22px]" />
            <span className="line-clamp-1">
              {vehicle?.numberOfSeats || 5}
              <FormattedMessage id="MAIN.VEHICLE.SEATS" defaultMessage=" seats" />
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
);

export default ReservationVehicleInfo;
