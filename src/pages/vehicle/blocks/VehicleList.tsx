import { useEffect, useState } from 'react';
import { KeenIcon } from '@/components';
import { getVehicles, VehicleDetails } from '@/api/cars.ts';
import { Paginated } from '@/api/common.ts';
import { Download, Filter } from 'lucide-react';
import clsx from 'clsx';
import VehiclesGridView from '../components/VehiclesGridView.tsx';
import VehiclesCardsView from '../components/VehiclesCardsView.tsx';
import DebouncedSearchInput from '@/components/DebouncedInputField.tsx';
import { FormattedMessage, useIntl } from 'react-intl';
import VehicleFilterModal from './VehicleFilterModal.tsx';
import { useVehicleFilters } from '@/hooks/useVehicleFilters';

type ViewMode = 'grid' | 'card';

type VehicleListProps = {
  fetchVehicleStats: () => void;
};

function VehicleList({ fetchVehicleStats }: VehicleListProps) {
  const intl = useIntl();
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [vehicles, setVehicles] = useState<Paginated<VehicleDetails>>();
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterModalOpen, setFilterModalOpen] = useState(false);
  const { filters, updateFilters, resetFilters, getDataGridFilters, getActiveFiltersCount } =
    useVehicleFilters();
  const activeFiltersCount = getActiveFiltersCount();

  useEffect(() => {
    (async () => {
      const vehicles = await getVehicles({
        pageIndex: 0,
        pageSize: 1,
        filters: [
          { id: '__any', value: searchQuery },
          ...getDataGridFilters()
        ]
      });
      setVehicles(vehicles);
    })();
  }, [searchQuery, getDataGridFilters]);

  return (
    <div className="card">
      <div className="px-4 sm:px-7 pt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="card-title">
          <h3>
            <FormattedMessage id="VEHICLE.LIST.VEHICLE" />
          </h3>
          <h4 className="text-sm font-thin text-[#B5B5C3]">
            <FormattedMessage
              id="VEHICLE.LIST.COUNT"
              values={{ count: vehicles?.totalCount ?? 0 }}
            />
          </h4>
        </div>
        <div className="flex items-center gap-4">
          {/* View Mode Buttons */}
          <button
            className={clsx(
              'p-3 transition-colors border rounded-lg flex items-center justify-center',
              viewMode === 'card' ? 'text-info' : 'hover:bg-gray-50'
            )}
            onClick={() => setViewMode('card')}
            title="Card View"
          >
            <KeenIcon
              style="duotone"
              icon="category"
              className={clsx(viewMode === 'card' ? 'text-info' : 'text-gray-400')}
            />
          </button>
          <button
            className={clsx(
              'p-3 transition-colors border rounded-lg flex items-center justify-center',
              viewMode === 'grid' ? 'text-info' : 'hover:bg-gray-50'
            )}
            onClick={() => setViewMode('grid')}
            title="Grid View"
          >
            <KeenIcon
              style="duotone"
              icon="row-horizontal"
              className={clsx(viewMode === 'grid' ? 'text-info' : 'text-gray-400')}
            />
          </button>
          {/* Filters Button */}
          <div className="flex items-center gap-4">
            <button
              className="flex items-center gap-2 px-3 py-2 text-gray-600 rounded-lg border hover:bg-gray-50"
              onClick={() => setFilterModalOpen(true)}
              type="button"
            >
              <Filter size={16} />
              <span>
                <FormattedMessage id="VEHICLE.ACTIONS.FILTERS" />
              </span>
              {activeFiltersCount > 0 && (
                <span className="flex items-center justify-center w-5 h-5 text-xs bg-gray-100 rounded-full">
                  {activeFiltersCount}
                </span>
              )}
            </button>
          </div>
          {/* Export Button */}
          <button className="flex items-center gap-2 px-3 py-2 text-gray-600 hover:bg-gray-50 rounded-lg border">
            <Download size={16} />
            <span>
              <FormattedMessage id="VEHICLE.ACTIONS.EXPORT" />
            </span>
          </button>

          {/* Search Input */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <KeenIcon style="duotone" icon="magnifier" />
            </div>
            <DebouncedSearchInput
              type="search"
              className="w-64 pl-10 pr-4 py-2 text-sm border rounded-lg focus:outline-none focus:ring-1 focus:ring-info focus:border-info input"
              placeholder={intl.formatMessage({ id: 'VEHICLE.ACTIONS.SEARCH.PLACEHOLDER' })}
              onDebounce={setSearchQuery}
            />
          </div>
        </div>
      </div>
      <div className="gap-cols responsive-card">
        <div className="card-body pt-2 px-2 sm:px-6 pb-7">
          {viewMode === 'grid' ? (
            <VehiclesGridView
              searchQuery={searchQuery}
              filters={getDataGridFilters()}
              refetchStats={fetchVehicleStats}
            />
          ) : (
            <VehiclesCardsView
              searchQuery={searchQuery}
              filters={filters}
              refetchStats={fetchVehicleStats}
            />
          )}
        </div>
      </div>

      <VehicleFilterModal
        open={filterModalOpen}
        onClose={() => setFilterModalOpen(false)}
        filters={filters}
        onApplyFilters={updateFilters}
        onResetFilters={resetFilters}
      />
    </div>
  );
}

export { VehicleList };
