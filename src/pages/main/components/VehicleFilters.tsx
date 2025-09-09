// src/pages/main/components/VehicleFilters.tsx
import { useEffect, useState } from 'react';
import { FormattedMessage } from 'react-intl';
import { KeenIcon } from '@/components';
import {
  getVehicleBrands,
  getVehicleFuelTypes,
  getVehicleTransmissionTypes,
  getVehicleTypes,
  type BrandOption,
  type FilterOption
} from '@/api/cars';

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
  // Filter options from API
  const [brandOptions, setBrandOptions] = useState<BrandOption[]>([]);
  const [fuelTypeOptions, setFuelTypeOptions] = useState<FilterOption[]>([]);
  const [gearOptions, setGearOptions] = useState<FilterOption[]>([]);
  const [typeOptions, setTypeOptions] = useState<FilterOption[]>([]);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const [brands, fuelTypes, transmissions, types] = await Promise.all([
          getVehicleBrands(),
          getVehicleFuelTypes(),
          getVehicleTransmissionTypes(),
          getVehicleTypes()
        ]);
        if (!mounted) return;
        setBrandOptions(brands || []);
        setFuelTypeOptions(fuelTypes || []);
        setGearOptions(transmissions || []);
        setTypeOptions(types || []);
      } catch (_err) {
        // Silently ignore for now; UI will still show All-only options
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, []);

  const handleFilterChange = (field: keyof BookingFilters, value: string) => {
    onFiltersChange({
      ...filters,
      [field]: value
    });
  };

  return (
    <div className="flex  justify-between items-center ">
      <div className="card-header p-0">
        <h3 className="card-title text-2xl font-bold">
          <FormattedMessage id="MAIN.VEHICLE_LIST.TITLE" defaultMessage="Vehicle List" />
        </h3>
      </div>
      <div className="card-body p-0">
        <div className="flex gap-3 justify-end">
          {/* Brand Filter */}
          <div className="flex flex-col gap-2">
            <select
              value={filters.brand || ''}
              onChange={(e) => handleFilterChange('brand', e.target.value)}
              className="select pe-8"
            >
              <option key={''} value={''} disabled>
                <FormattedMessage id="MAIN.FILTERS.BRAND" defaultMessage="Brand" />
              </option>
              <option key={'all-brand'} value={''}>
                <FormattedMessage id="COMMON.ALL" defaultMessage="All" />
              </option>
              {brandOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.name}
                </option>
              ))}
            </select>
          </div>

          {/* Fuel Type Filter */}
          <div className="flex flex-col gap-2">
            <select
              value={filters.fuelType || ''}
              onChange={(e) => handleFilterChange('fuelType', e.target.value)}
              className="select pe-8"
            >
              <option key={''} value={''} disabled>
                <FormattedMessage id="MAIN.FILTERS.FUEL_TYPE" defaultMessage="Fuel Type" />
              </option>
              <option key={'all-fuel'} value={''}>
                <FormattedMessage id="COMMON.ALL" defaultMessage="All" />
              </option>
              {fuelTypeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.name}
                </option>
              ))}
            </select>
          </div>

          {/* Transmission Filter */}
          <div className="flex flex-col gap-2">
            <select
              value={filters.gear || ''}
              onChange={(e) => handleFilterChange('gear', e.target.value)}
              className="select pe-8"
            >
              <option key={''} value={''} disabled>
                <FormattedMessage id="MAIN.FILTERS.TRANSMISSION" defaultMessage="Transmission" />
              </option>
              <option key={'all-gear'} value={''}>
                <FormattedMessage id="COMMON.ALL" defaultMessage="All" />
              </option>
              {gearOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.name}
                </option>
              ))}
            </select>
          </div>

          {/* Type Filter */}
          <div className="flex flex-col gap-2">
            <select
              value={filters.type || ''}
              onChange={(e) => handleFilterChange('type', e.target.value)}
              className="select pe-8"
            >
              <option key={''} value={''} disabled>
                <FormattedMessage id="MAIN.FILTERS.TYPE" defaultMessage="Type" />
              </option>
              <option key={'all-type'} value={''}>
                <FormattedMessage id="COMMON.ALL" defaultMessage="All" />
              </option>
              {typeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.name}
                </option>
              ))}
            </select>
          </div>

          {/* Search Filter */}
          <div className="flex flex-col gap-2">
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
