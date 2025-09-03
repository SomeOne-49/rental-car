import { useTripsContext } from '../providers/TripsContext';
import 'react-resizable/css/styles.css';
import TripCard from './TripCard';
import { FormattedMessage } from 'react-intl';
import { CircularProgress } from '@mui/material';

export const MainCard = ({ isSearching }: { isSearching: boolean }) => {
  const { intervalType, trips, loading, selectedVehicle } = useTripsContext();

  return (
    <div>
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
        <>
          {trips.map((tripGroup) => (
            <TripCard
              key={tripGroup.id}
              date={tripGroup.date}
              tripGroup={tripGroup}
              loading={false}
              fetchTripsForDate={() => Promise.resolve()}
              intervalType={intervalType}
              alwaysOpen={trips.length === 1}
            />
          ))}
        </>
      )}
    </div>
  );
};
