import { useTripsContext } from '../providers/TripsContext';
import 'react-resizable/css/styles.css';
import { TripsSearch } from './TripsSearch';
import { FormattedMessage } from 'react-intl';
import { CircularProgress } from '@mui/material';
import { TripsIcon } from '@/assets/svg/menu-icons-tsx';
import { useMemo } from 'react';

export const SearchBlock = ({
  isSearching,
  setIsSearching
}: {
  isSearching: boolean;
  setIsSearching: (val: boolean) => void;
}) => {
  const {
    setSelectedVehicle,
    searchDeviceQuery,
    setSearchDeviceQuery,
    dateTime,
    setDateTime,
    search,
    loading,
    trips
  } = useTripsContext();

  const handleSearch = async () => {
    if (!searchDeviceQuery || !dateTime) return;
    setIsSearching(true);
    try {
      await search();
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setIsSearching(false);
    }
  };

  const summary = useMemo(() => {
    if (!trips[0] || !trips[0].trips.length) return null;
    return {
      totalDuration: trips[0].trips.reduce((acc, trip) => acc + trip.totalDuration, 0),
      mileage: trips[0].trips.reduce((acc, trip) => acc + trip.mileage, 0),
      maxSpeed: trips[0].trips.reduce((acc, trip) => Math.max(acc, trip.maxSpeed), 0)
    };
  }, [trips]);

  return (
    <div className="grid grid-cols-2 gap-5 pb-3 mb-3 border-b border-dashed border-gray-600 sticky top-0 card border-0 rounded-none z-15 pt-5">
      <div className="grid grid-cols-4 gap-5 items-end">
        <div className="flex gap-8 items-center col-span-2">
          <h2 className="text-2xl font-bold">
            <FormattedMessage id="TRIPS.FIELD.TRIPS" />
          </h2>
          <div className="flex flex-col gap-2 shrink-0 flex-1">
            <div className="text-xs font-medium text-[#3F4254] dark:text-gray-50">
              <FormattedMessage id="TRIPS.FIELD.SEARCH_DEVICES" />
            </div>
            <TripsSearch
              search={searchDeviceQuery}
              setSearch={setSearchDeviceQuery}
              onSelectDevice={setSelectedVehicle}
              loading={loading}
            />
          </div>
        </div>
        <div className="flex flex-col gap-2 shrink-0">
          <div className="text-xs font-medium text-[#3F4254] dark:text-gray-50">
            <FormattedMessage id="TRIPS.FIELD.DATE_TIME" />
          </div>
          <div className="input input-sm h-[34px] shrink-0">
            <input
              type="date"
              className="dark:[color-scheme:dark]"
              value={dateTime || ''}
              onChange={(e) => {
                setDateTime(e.target.value || undefined);
              }}
            />
          </div>
        </div>
        <button
          className="btn h-[34px] btn-info justify-center  font-medium shrink-0 relative"
          onClick={handleSearch}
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
      </div>
      {trips[0] && (
        <div className="grid grid-cols-3 gap-3">
          <div className="border p-2 card flex flex-row items-center gap-3 rounded-xl border-gray-600 h-[58px]">
            <div className="size-10 rounded-xl grid place-content-center shrink-0 bg-indigo-600 text-white">
              <TripsIcon fill="#fff" />
            </div>
            <div className="flex flex-col gap-1">
              <h4 className="font-bold text-xl">{trips[0].trips.length}</h4>
              <h5 className="text-gray-600 text-sm font-medium">
                {' '}
                <FormattedMessage id="TRIPS.FIELD.TRIPS" />
              </h5>
            </div>
          </div>
          <div className="border p-2 card flex flex-row items-center gap-3 rounded-xl border-gray-600 h-[58px]">
            <div className="size-10 rounded-xl grid place-content-center shrink-0 bg-indigo-600 text-white">
              <TripsIcon fill="#fff" />
            </div>
            <div className="flex flex-col gap-1">
              <h4 className="font-bold text-xl">{summary?.maxSpeed}</h4>
              <h5 className="text-gray-600 text-sm font-medium">
                {' '}
                <FormattedMessage id="TRIPS.FIELD.MAX_SPEED" />
              </h5>
            </div>
          </div>
          <div className="border p-2 card flex flex-row items-center gap-3 rounded-xl border-gray-600 h-[58px]">
            <div className="size-10 rounded-xl grid place-content-center shrink-0 bg-indigo-600 text-white">
              <TripsIcon fill="#fff" />
            </div>
            <div className="flex flex-col gap-1">
              <h4 className="font-bold text-xl">{summary?.mileage.toFixed(2)}</h4>
              <h5 className="text-gray-600 text-sm font-medium">
                {' '}
                <FormattedMessage id="TRIPS.FIELD.MILEAGE" />
              </h5>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
