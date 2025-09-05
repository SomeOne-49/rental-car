import { useTripsContext } from '../providers/TripsContext';
import 'react-resizable/css/styles.css';
import TripCard from './TripCard';
import { FormattedMessage, useIntl } from 'react-intl';
import { CircularProgress } from '@mui/material';
import { ButtonRadioGroup } from '@/components/blocks/ButtonRadioGroup';
import { IntervalType } from '@/api/trips';

export const MainCard = ({ isSearching }: { isSearching: boolean }) => {
  const intl = useIntl();
  const { intervalType, trips, loading, selectedVehicle, setIntervalType } = useTripsContext();

  return (
    <>
      <div className="sticky top-0 card z-10 rounded-none p-2 border-0">
        <ButtonRadioGroup<IntervalType>
          selection={intervalType}
          setSelection={setIntervalType}
          selections={[IntervalType.Trip, IntervalType.Parking]}
          translations={{
            [IntervalType.Trip]: intl.formatMessage({ id: 'TRIPS.FIELD.TRIP' }),
            [IntervalType.Parking]: intl.formatMessage({ id: 'TRIPS.FIELD.PARKING' })
          }}
          className="w-full btn data-[selected=true]:btn-dark btn-light data-[selected=false]:btn-clear items-center justify-center"
        />
      </div>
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
    </>
  );
};
