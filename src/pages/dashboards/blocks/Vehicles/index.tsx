import { getVehicles, VehicleDetails } from '@/api/cars';
import { Paginated } from '@/api/common';
import { KeenIcon } from '@/components';
import { toAbsoluteUrl } from '@/utils';
import { useEffect, useState } from 'react';
import { useIntl, FormattedMessage } from 'react-intl';
import VehiclesCardsView from '@/pages/vehicle/components/VehiclesCardsView';
import VehiclesGridView from '@/pages/vehicle/components/VehiclesGridView';
import clsx from 'clsx';

const COLUMN_COUNT = 3;

type ViewMode = 'grid' | 'card';

export function VehicleList() {
  const intl = useIntl();
  const [vehicles, setVehicles] = useState<Paginated<VehicleDetails>>();
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [refreshKey, setRefreshKey] = useState(0);

  const refetchStats = () => {
    setRefreshKey((prev) => prev + 1);
  };

  useEffect(() => {
    getVehicles({ start: 0, end: 20, search: searchQuery }).then(setVehicles);
  }, [searchQuery, refreshKey]);

  return (
    <div className="card">
      <div className="px-7 pt-6 flex items-center justify-between">
        <div className="card-title">
          <h3>
            <FormattedMessage id="DASHBOARD.VEHICLE_LIST.TITLE" defaultMessage="Vehicle" />
          </h3>
          <h4 className="text-sm font-thin text-[#B5B5C3]">
            <FormattedMessage
              id="DASHBOARD.VEHICLE_LIST.SUBTITLE"
              defaultMessage="You have {count, plural, one {vehicle} other {vehicles}}"
              values={{ count: vehicles?.totalCount ?? 0 }}
            />
          </h4>
        </div>

        <div className="flex gap-7 items-center">
          {/* View Mode Toggle Buttons */}
          <div className="flex items-center gap-2">
            <button
              className={clsx(
                'p-3 transition-colors border rounded-lg flex items-center justify-center',
                viewMode === 'card' ? 'text-info border-info bg-info/10' : 'hover:bg-gray-50'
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
                viewMode === 'grid' ? 'text-info border-info bg-info/10' : 'hover:bg-gray-50'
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
          </div>

          <div className="input max-w-48">
            <KeenIcon icon="magnifier" />
            <input
              type="text"
              placeholder={intl.formatMessage({ id: 'COMMON.SEARCH', defaultMessage: 'Search' })}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <a href="/vehicles/add-vehicle">
            <button className="btn btn-info px-4">
              <img src={toAbsoluteUrl('/media/icons/add-user.svg')} />
              <FormattedMessage id="DASHBOARD.VEHICLE_LIST.ADD_CAR" />
            </button>
          </a>
        </div>
      </div>

      <div className="card-body pt-2 px-6 pb-3 [direction:ltr]">
        {viewMode === 'card' ? (
          <VehiclesCardsView
            key={`cards-${refreshKey}`}
            searchQuery={searchQuery}
            columnCount={COLUMN_COUNT}
            refetchStats={refetchStats}
          />
        ) : (
          <VehiclesGridView
            key={`grid-${refreshKey}`}
            searchQuery={searchQuery}
            refetchStats={refetchStats}
          />
        )}
      </div>
    </div>
  );
}
