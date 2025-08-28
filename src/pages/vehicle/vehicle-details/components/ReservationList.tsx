import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FormattedMessage, useIntl } from 'react-intl';
import { KeenIcon } from '@/components';
import DebouncedSearchInput from '@/components/DebouncedInputField';
import ReservationsGridView from '@/components/blocks/reservation-view/ReservationsGridView';

function VehicleReservationList({ id }: { id: string }) {
  const intl = useIntl();
  const [searchQuery, setSearchQuery] = useState<string>('');

  return (
    <div className="grid card p-4">
      {/* Header with Add Reservation Button and Search */}
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-xl text-gray-800">
          <FormattedMessage id="RESERVATION.LIST.TITLE" />
        </h3>

        <div className="flex items-center gap-4">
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
          <ReservationsGridView searchQuery={searchQuery} vehicleId={id} />
        </div>
      </div>
    </div>
  );
}

export { VehicleReservationList };
