// src/pages/main/components/VehicleFilters.tsx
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

interface VehicleFiltersProps {
  filters: BookingFilters;
  onFiltersChange: (filters: BookingFilters) => void;
}

const VehicleFilters = ({ filters, onFiltersChange }: VehicleFiltersProps) => {
  // Filter options
  const brandOptions = [
    { value: '', label: 'MAIN.FILTERS.ALL_BRANDS' },
    // Will be populated later based on API or static list
    { value: 'BMW', label: 'BMW' },
    { value: 'Mercedes', label: 'Mercedes' },
    { value: 'Audi', label: 'Audi' },
    { value: 'Toyota', label: 'Toyota' },
    { value: 'Honda', label: 'Honda' }
  ];

  const fuelTypeOptions = [
    { value: '', label: 'MAIN.FILTERS.ALL_FUEL_TYPES' },
    { value: 'Hybrid', label: 'VEHICLE.FORM.INFORMATION.FUEL_TYPE.HYBRID' },
    { value: 'Diesel', label: 'VEHICLE.FORM.INFORMATION.FUEL_TYPE.DIESEL' },
    { value: 'Benzin', label: 'VEHICLE.FORM.INFORMATION.FUEL_TYPE.BENZIN' },
    { value: 'LPG', label: 'VEHICLE.FORM.INFORMATION.FUEL_TYPE.LPG' },
    { value: 'Kerosine', label: 'VEHICLE.FORM.INFORMATION.FUEL_TYPE.KEROSINE' },
    { value: 'Electric', label: 'VEHICLE.FORM.INFORMATION.FUEL_TYPE.ELECTRIC' }
  ];

  const gearOptions = [
    { value: '', label: 'MAIN.FILTERS.ALL_TRANSMISSIONS' },
    { value: 'Automatic', label: 'VEHICLE.FORM.INFORMATION.GEAR.AUTOMATIC' },
    { value: 'Manual', label: 'VEHICLE.FORM.INFORMATION.GEAR.MANUAL' }
  ];

  const typeOptions = [
    { value: '', label: 'MAIN.FILTERS.ALL_TYPES' },
    { value: 'PROMO', label: 'VEHICLE.FORM.INFORMATION.CAR_TYPE.PROMO' },
    { value: 'Pickup', label: 'VEHICLE.FORM.INFORMATION.CAR_TYPE.PICKUP' },
    { value: 'COMFORT', label: 'VEHICLE.FORM.INFORMATION.CAR_TYPE.COMFORT' },
    { value: 'SUV', label: 'VEHICLE.FORM.INFORMATION.CAR_TYPE.SUV' },
    { value: 'Bus', label: 'VEHICLE.FORM.INFORMATION.CAR_TYPE.BUS' },
    { value: 'Van', label: 'VEHICLE.FORM.INFORMATION.CAR_TYPE.VAN' }
  ];

  const handleFilterChange = (field: keyof BookingFilters, value: string) => {
    onFiltersChange({
      ...filters,
      [field]: value
    });
  };

  return (
    <div className="card">
      <div className="card-header">
        <h3 className="card-title">
          <FormattedMessage id="MAIN.VEHICLE_LIST.TITLE" defaultMessage="Vehicle List" />
        </h3>
      </div>
      <div className="card-body">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* Brand Filter */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-700">
              <FormattedMessage id="MAIN.FILTERS.BRAND" defaultMessage="Brand" />
            </label>
            <select
              value={filters.brand || ''}
              onChange={(e) => handleFilterChange('brand', e.target.value)}
              className="select"
            >
              {brandOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  <FormattedMessage id={option.label} defaultMessage={option.value || 'All'} />
                </option>
              ))}
            </select>
          </div>

          {/* Fuel Type Filter */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-700">
              <FormattedMessage id="MAIN.FILTERS.FUEL_TYPE" defaultMessage="Fuel Type" />
            </label>
            <select
              value={filters.fuelType || ''}
              onChange={(e) => handleFilterChange('fuelType', e.target.value)}
              className="select"
            >
              {fuelTypeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  <FormattedMessage id={option.label} defaultMessage={option.value || 'All'} />
                </option>
              ))}
            </select>
            {filters.fuelType === 'Hybrid' && (
              <span className="text-xs text-gray-500">
                <FormattedMessage id="MAIN.FILTERS.HYBRID_COUNT" defaultMessage="2" />
              </span>
            )}
          </div>

          {/* Transmission Filter */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-700">
              <FormattedMessage id="MAIN.FILTERS.TRANSMISSION" defaultMessage="Transmission" />
            </label>
            <select
              value={filters.gear || ''}
              onChange={(e) => handleFilterChange('gear', e.target.value)}
              className="select"
            >
              {gearOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  <FormattedMessage id={option.label} defaultMessage={option.value || 'All'} />
                </option>
              ))}
            </select>
          </div>

          {/* Type Filter */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-700">
              <FormattedMessage id="MAIN.FILTERS.TYPE" defaultMessage="Type" />
            </label>
            <select
              value={filters.type || ''}
              onChange={(e) => handleFilterChange('type', e.target.value)}
              className="select"
            >
              {typeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  <FormattedMessage id={option.label} defaultMessage={option.value || 'All'} />
                </option>
              ))}
            </select>
          </div>

          {/* Search Filter */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-700">
              <FormattedMessage id="MAIN.FILTERS.SEARCH" defaultMessage="Search" />
            </label>
            <div className="relative">
              <input
                type="text"
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                placeholder="Search vehicles..."
                className="input pl-10"
              />
              <KeenIcon
                icon="magnifier"
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VehicleFilters;
