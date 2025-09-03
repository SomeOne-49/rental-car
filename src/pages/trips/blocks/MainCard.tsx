import { useTripsContext } from '../providers/TripsContext';
import 'react-resizable/css/styles.css';
import TripCard from './TripCard';
import { TripsSearch } from './TripsSearch';
import { FormattedMessage, useIntl } from 'react-intl';
import { ButtonRadioGroup } from '@/components/blocks/ButtonRadioGroup';
import { IntervalType } from '@/api/trips';
import { useState } from 'react';
import { CircularProgress } from '@mui/material';

export const MainCard = () => {
  const intl = useIntl();
  const {
    setSelectedVehicle,
    searchDeviceQuery,
    setSearchDeviceQuery,
    dateTime,
    setDateTime,
    intervalType,
    setIntervalType,
    newSearch,
    trips,
    loading,
    selectedVehicle
  } = useTripsContext();

  const [isSearching, setIsSearching] = useState(false);

  const handleNewSearch = async () => {
    if (!searchDeviceQuery || !dateTime) return;
    setIsSearching(true);
    try {
      await newSearch();
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="card-body flex flex-col gap-2 px-3 py-3">
      <TripsSearch
        search={searchDeviceQuery}
        setSearch={setSearchDeviceQuery}
        onSelectDevice={setSelectedVehicle}
        loading={loading}
      />
      <div className="flex flex-col gap-2 shrink-0">
        <div className="text-xs font-medium text-[#3F4254] dark:text-gray-50">
          <FormattedMessage id="TRIPS.FIELD.DATE_TIME" />
        </div>
        <div className="input input-sm h-[34px] shrink-0">
          <input
            type="datetime-local"
            className="dark:[color-scheme:dark]"
            value={dateTime || ''}
            onChange={(e) => {
              setDateTime(e.target.value || undefined);
            }}
          />
        </div>
      </div>
      <ButtonRadioGroup<IntervalType>
        selection={intervalType}
        setSelection={setIntervalType}
        selections={[IntervalType.Trip, IntervalType.Parking]}
        translations={{
          [IntervalType.Trip]: intl.formatMessage({ id: 'TRIPS.FIELD.TRIP' }),
          [IntervalType.Parking]: intl.formatMessage({ id: 'TRIPS.FIELD.PARKING' })
        }}
        className="w-full btn data-[selected=true]:btn-dark btn-light data-[selected=false]:btn-clear items-center justify-center mb-4"
      />
      <button
        className="btn btn-info justify-center text-xs font-medium shrink-0 mt-2 relative"
        onClick={handleNewSearch}
        disabled={!searchDeviceQuery || !dateTime || loading || isSearching}
      >
        {isSearching ? (
          <>
            <CircularProgress size={16} className="mr-2" color="inherit" />
            <FormattedMessage id="COMMON.SEARCH" defaultMessage="Searching..." />
          </>
        ) : (
          <FormattedMessage id={'COMMON.SEARCH'} />
        )}
      </button>

      {loading || isSearching ? (
        <div className="text-center text-gray-500 h-full flex items-center justify-center py-2">
          <div className="flex flex-col items-center gap-2">
            <CircularProgress size={24} />
            <FormattedMessage id="COMMON.LOADING" />
          </div>
        </div>
      ) : trips.length === 0 && selectedVehicle ? (
        <div className="text-center text-gray-500 h-full flex items-center justify-center py-2">
          <div className="flex flex-col items-center gap-2">
            <FormattedMessage id="DATA_GRID.EMPTY" />
          </div>
        </div>
      ) : (
        <div className="scrollable-y-auto pb-2 flex flex-col gap-[10px]">
          {trips.map((tripGroup) => (
            <TripCard
              key={tripGroup.id}
              date={tripGroup.date}
              tripGroup={tripGroup}
              loading={false}
              fetchTripsForDate={() => Promise.resolve()}
              intervalType={intervalType}
            />
          ))}
        </div>
      )}
    </div>
  );
};
