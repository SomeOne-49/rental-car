import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FormattedMessage, useIntl } from 'react-intl';
import { KeenIcon } from '@/components';
import DebouncedSearchInput from '@/components/DebouncedInputField';
import ReservationsCardsView from '@/components/blocks/reservation-view/ReservationsCardsView';
import ReservationsGridView from '@/components/blocks/reservation-view/ReservationsGridView';
import clsx from 'clsx';

type ViewMode = 'grid' | 'card';

type ReservationListProps = {
  fetchReservationStats?: () => void;
  dateFilter: string;
};

function ReservationList({ fetchReservationStats, dateFilter }: ReservationListProps) {
  const intl = useIntl();
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');

  return (
    <div className="grid card p-4">
      {/* Header with Add Reservation Button and Search */}
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-xl text-gray-800">
          <FormattedMessage id="RESERVATION.LIST.TITLE" />
        </h3>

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

          {/* Search Input */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <KeenIcon style="duotone" icon="magnifier" />
            </div>
            <DebouncedSearchInput
              type="search"
              className="w-64 pl-10 pr-4 py-2 text-sm border rounded-lg focus:outline-none focus:ring-1 focus:ring-info focus:border-info input"
              placeholder={intl.formatMessage({ id: 'RESERVATION.ACTIONS.SEARCH.PLACEHOLDER' })}
              onDebounce={setSearchQuery}
            />
          </div>

          <Link to="/reservations/add-reservation">
            <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium text-sm">
              <FormattedMessage id="RESERVATION.LIST.ADD_NEW" />
            </button>
          </Link>
        </div>
      </div>

      {/* Reservation View */}
      <div className="gap-cols responsive-card">
        <div className="card-body p-0">
          {viewMode === 'grid' ? (
            <ReservationsGridView
              searchQuery={searchQuery}
              filters={[{ id: 'dateFilter', value: dateFilter }]}
            />
          ) : (
            <ReservationsCardsView
              searchQuery={searchQuery}
              refetchStats={fetchReservationStats}
              columnCount={2}
              filters={{ dateFilter: dateFilter }}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export { ReservationList };
