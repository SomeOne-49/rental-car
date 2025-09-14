// src/pages/main/components/VehicleFilters.tsx
import { useEffect, useMemo, useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { KeenIcon } from '@/components';
import {
  getVehicleBrands,
  getVehicleFuelTypes,
  getVehicleTransmissionTypes,
  getVehicleTypes,
  type BrandOption,
  type FilterOption
} from '@/api/cars';
import { BookingFilters } from '../MainPage';

interface VehicleFiltersProps {
  filters: BookingFilters;
  onFiltersChange: (filters: BookingFilters) => void;
}

const VehicleFilters = ({ filters, onFiltersChange }: VehicleFiltersProps) => {
  const intl = useIntl();

  // Filter options from API
  const [brandOptions, setBrandOptions] = useState<BrandOption[]>([]);
  const [fuelTypeOptions, setFuelTypeOptions] = useState<FilterOption[]>([]);
  const [gearOptions, setGearOptions] = useState<FilterOption[]>([]);
  const [typeOptions, setTypeOptions] = useState<FilterOption[]>([]);
  const [brandSearch, setBrandSearch] = useState('');
  const [brandFocused, setBrandFocused] = useState(false);
  const [brandHovered, setBrandHovered] = useState(false);

  const shownBrands = useMemo(() => {
    if (!brandSearch) return brandOptions;
    const query = brandSearch.toLowerCase();
    return brandOptions.filter((b) => b.name.toLowerCase().includes(query));
  }, [brandOptions, brandSearch]);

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
  }, [intl.locale]);

  // Sync brand search input when selected brand or options/language change
  useEffect(() => {
    if (brandFocused) return;
    if (!filters.brand) {
      setBrandSearch('');
      return;
    }
    const current = brandOptions.find((b) => b.value === filters.brand);
    setBrandSearch(current?.name || '');
  }, [filters.brand, brandOptions, brandFocused]);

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
          <div className="flex flex-col gap-2 relative min-w-48">
            <div className="input flex items-center gap-2">
              <input
                type="text"
                value={brandSearch}
                onChange={(e) => setBrandSearch(e.target.value)}
                onFocus={() => setBrandFocused(true)}
                onBlur={() => setBrandFocused(false)}
                placeholder={intl.formatMessage({
                  id: 'MAIN.FILTERS.BRAND',
                  defaultMessage: 'Brand'
                })}
                className=""
              />
            </div>

            {(brandFocused || brandHovered) && (
              <div
                className="absolute top-[calc(100%+4px)] px-2 left-0 w-full max-h-80 card dark:border-gray-200 mt-1 z-50 overflow-auto"
                onMouseEnter={() => setBrandHovered(true)}
                onMouseLeave={() => setBrandHovered(false)}
              >
                <div
                  className="p-2 hover:bg-gray-100 flex justify-between items-center gap-2 cursor-pointer"
                  onClick={() => {
                    handleFilterChange('brand', '');
                    setBrandSearch('');
                    setBrandHovered(false);
                  }}
                >
                  <span className="font-monospace">
                    <FormattedMessage id="COMMON.ALL" defaultMessage="All" />
                  </span>
                </div>
                {shownBrands.map((option) => (
                  <div key={option.value}>
                    <div
                      className="p-2 hover:bg-gray-100 flex justify-between items-center gap-2 cursor-pointer"
                      onClick={() => {
                        handleFilterChange('brand', option.value);
                        setBrandSearch(option.name);
                        setBrandHovered(false);
                      }}
                    >
                      <span className="font-monospace">{option.name}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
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
                placeholder={intl.formatMessage({
                  id: 'VEHICLE.SEARCH.PLACEHOLDER',
                  defaultMessage: 'Search...'
                })}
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
