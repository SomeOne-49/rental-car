// src/pages/main/components/BookingInfoForm.tsx
import { useEffect, useMemo } from 'react';
import { FormattedMessage } from 'react-intl';
import { KeenIcon } from '@/components';

interface BookingFilters {
  pickupDate: string;
  dropoffDate: string;
  pickupLocation: string;
  dropoffLocation: string;
  brand?: string;
  fuelType?: string;
  gear?: string;
  type?: string;
  search: string;
}

interface BookingInfoFormProps {
  filters: BookingFilters;
  onFiltersChange: (filters: BookingFilters) => void;
}

const BookingInfoForm = ({ filters, onFiltersChange }: BookingInfoFormProps) => {
  // Calculate rental days
  const rentalDays = useMemo(() => {
    if (filters.pickupDate && filters.dropoffDate) {
      const pickup = new Date(filters.pickupDate);
      const dropoff = new Date(filters.dropoffDate);
      const diffTime = Math.abs(dropoff.getTime() - pickup.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays;
    }
    return 0;
  }, [filters.pickupDate, filters.dropoffDate]);

  const locationOptions = ['Airport', 'Downtown', 'Hotel'];

  const handleInputChange = (field: keyof BookingFilters, value: string) => {
    onFiltersChange({
      ...filters,
      [field]: value
    });
  };

  return (
    <div className="card">
      <div className="card-body">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-5">
          {/* Tay Rent - Rental Days */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-700">
              <FormattedMessage id="MAIN.BOOKING.TAY_RENT" defaultMessage="Tay Rent" />
            </label>
            <div className="flex items-center gap-2 p-3 border border-gray-300 rounded-lg bg-gray-50">
              <KeenIcon icon="calendar" className="text-gray-500" />
              <span className="text-sm font-medium text-gray-900">
                <FormattedMessage
                  id="MAIN.BOOKING.RENTAL_DAYS"
                  defaultMessage="{days} {days, plural, one {Day} other {Days}}"
                  values={{ days: rentalDays }}
                />
              </span>
            </div>
          </div>

          {/* Pickup Location */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-700">
              <FormattedMessage
                id="MAIN.BOOKING.PICKUP_LOCATION"
                defaultMessage="Locations Pick - Up"
              />
            </label>
            <select
              value={filters.pickupLocation}
              onChange={(e) => handleInputChange('pickupLocation', e.target.value)}
              className="select"
            >
              {locationOptions.map((location) => (
                <option key={location} value={location}>
                  {location}
                </option>
              ))}
            </select>
          </div>

          {/* Dropoff Location */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-700">
              <FormattedMessage
                id="MAIN.BOOKING.DROPOFF_LOCATION"
                defaultMessage="Locations Drop - Off"
              />
            </label>
            <select
              value={filters.dropoffLocation}
              onChange={(e) => handleInputChange('dropoffLocation', e.target.value)}
              className="select"
            >
              {locationOptions.map((location) => (
                <option key={location} value={location}>
                  {location}
                </option>
              ))}
            </select>
          </div>

          {/* Pickup Date */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-700">
              <FormattedMessage id="MAIN.BOOKING.PICKUP_DATE" defaultMessage="Pick - Up" />
            </label>
            <input
              type="date"
              value={filters.pickupDate}
              onChange={(e) => handleInputChange('pickupDate', e.target.value)}
              className="input"
            />
          </div>

          {/* Dropoff Date */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-700">
              <FormattedMessage id="MAIN.BOOKING.DROPOFF_DATE" defaultMessage="Drop - Off" />
            </label>
            <input
              type="date"
              value={filters.dropoffDate}
              onChange={(e) => handleInputChange('dropoffDate', e.target.value)}
              className="input"
              min={filters.pickupDate}
            />
          </div>

          {/* Search Button */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-700 opacity-0">
              <FormattedMessage id="MAIN.BOOKING.SEARCH" defaultMessage="Search" />
            </label>
            <button className="btn btn-primary h-[44px]">
              <KeenIcon icon="magnifier" />
              <FormattedMessage id="MAIN.BOOKING.SEARCH" defaultMessage="Search" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingInfoForm;
