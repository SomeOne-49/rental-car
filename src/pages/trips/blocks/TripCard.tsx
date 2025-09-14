import React, { useMemo, useState } from 'react';
import { formatInTimeZone } from 'date-fns-tz';
import { toAbsoluteUrl } from '@/utils';
import { IntervalType, Trip, TripGroup } from '@/api/trips';
import { Collapse, CircularProgress } from '@mui/material';
import { KeenIcon } from '@/components';
import { useTripsContext } from '../providers/TripsContext';
import { useAnimationContext } from '../providers/AnimationContext';
import { useAuthContext } from '@/auth';
import { FormattedMessage } from 'react-intl';
import { useLanguage } from '@/i18n';
import clsx from 'clsx';
import { FaPlay, FaPause } from 'react-icons/fa';
import TripListCard from './TripListCard';
import ParkingListCard from './ParkingListCard';

function formatTotalDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  return `${hours} h , ${minutes} min , ${secs} sec`;
}

interface TripCardProps {
  date: Date;
  tripGroup: TripGroup | null | undefined;
  loading: boolean;
  fetchTripsForDate: (date: Date) => Promise<void>;
  intervalType: IntervalType;
  animation?: boolean;
  alwaysOpen?: boolean;
}

const TripCard: React.FC<TripCardProps> = ({
  date,
  tripGroup,
  loading,
  fetchTripsForDate,
  intervalType,
  animation = true,
  alwaysOpen = false
}) => {
  const { isRTL } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [hasRequested, setHasRequested] = useState(false);
  const {
    setSelectedTrip,
    selectedTrip,
    selectedTrips,
    handleTripSelection,
    handleDeselectAll,
    setSelectedTrips
  } = useTripsContext();
  const [selectAll, setSelectAll] = useState(false);
  const { stop, play, playing, pause } = useAnimationContext();
  const { currentUser } = useAuthContext();

  const handleExpand = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isOpen && !tripGroup && !loading && !hasRequested) {
      setHasRequested(true);
      await fetchTripsForDate(date);
      setIsOpen(true);
    } else {
      setIsOpen((prev) => !prev);
    }
  };

  const handleTripClick = (trip: Trip) => {
    handleTripSelection(trip);
  };

  const isTripSelected = (trip: Trip) => {
    return selectedTrips.some((t) => t.id === trip.id);
  };

  const summary = useMemo(() => {
    if (!tripGroup || !tripGroup.trips.length) return null;
    return {
      totalDuration: tripGroup.trips.reduce((acc, trip) => acc + trip.totalDuration, 0),
      mileage: tripGroup.trips.reduce((acc, trip) => acc + trip.mileage, 0),
      maxSpeed: tripGroup.trips.reduce((acc, trip) => Math.max(acc, trip.maxSpeed), 0)
    };
  }, [tripGroup]);

  React.useEffect(() => {
    if (isOpen) {
      setHasRequested(false);
      fetchTripsForDate(date);
      setHasRequested(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [intervalType]);

  return (
    <div
      className={`flex flex-col mb-1.5 rounded-[10px] border-2 border-[#E7E8ED] dark:border-gray-200 overflow-hidden data-[selected=true]:border-[#5271FF] data-[selected=true]:shadow-md shrink-0 transition-all duration-200 ${alwaysOpen && 'min-h-[calc(100%-62px)]'}`}
      data-selected={tripGroup && selectedTrip === tripGroup}
    >
      {!alwaysOpen && (
        <div
          onClick={handleExpand}
          className="flex flex-col gap-2 p-2 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors duration-150"
          style={{ direction: isRTL() ? 'rtl' : 'ltr' }}
        >
          <div className="flex px-[6px] items-center justify-between py-2">
            <div className="text-sm font-semibold text-[#3F4254] dark:text-gray-50">
              {formatInTimeZone(date, currentUser?.timezone || 'UTC', 'EEEE dd/MM/yyyy')}
            </div>
            <div
              className="flex items-center justify-center cursor-pointer p-1"
              onClick={handleExpand}
            >
              {loading ? (
                <CircularProgress size={12} color="inherit" />
              ) : (
                <KeenIcon icon={isOpen ? 'up' : 'down'} className="dark:text-[#F5F5FC]" />
              )}
            </div>
          </div>
        </div>
      )}
      <Collapse in={isOpen || alwaysOpen}>
        {loading ? (
          <div className="flex justify-center items-center p-3">
            <CircularProgress size={24} />
          </div>
        ) : !tripGroup || !tripGroup.trips.length ? (
          <div className="flex justify-center items-center p-3 text-gray-500">
            <FormattedMessage id="COMMON.NO_DATA" defaultMessage="No data to display" />
          </div>
        ) : (
          <>
            {alwaysOpen && (
              <div className="flex gap-2 items-center justify-between p-2 pb-0">
                <label className="flex gap-1 items-center">
                  <div className="switch switch-sm">
                    <input
                      type="checkbox"
                      checked={selectAll}
                      onChange={(e) => {
                        setSelectAll(e.target.checked);
                        stop();
                        if (e.target.checked && tripGroup) {
                          setSelectedTrip(selectedTrip === tripGroup ? undefined : tripGroup);
                          setSelectedTrips(tripGroup.trips);
                        } else {
                          setSelectedTrip(undefined);
                          handleDeselectAll();
                        }
                      }}
                    />
                  </div>
                  <FormattedMessage id={'COMMON.ALL'} />
                </label>
                <div className="flex flex-col p-2 items-center justify-center">
                  <div className="text-xs font-medium text-[#3F4254] dark:text-gray-50">
                    {selectedTrips?.length || 0} {selectedTrips?.length === 1 ? 'Item' : 'Items'}{' '}
                    Selected
                  </div>
                </div>
              </div>
            )}
            <div
              className={`flex flex-col gap-1 py-[10px] font-medium text-[10px] text-[#0F0F0F] dark:text-gray-50  px-[6px] ${alwaysOpen && 'min-h-full'}`}
            >
              {tripGroup.trips.map((trip) =>
                intervalType === IntervalType.Trip ? (
                  <TripListCard
                    key={trip.id}
                    trip={trip}
                    isSelected={isTripSelected(trip)}
                    alwaysOpen={alwaysOpen}
                    handleTripClick={alwaysOpen ? handleTripClick : undefined}
                  />
                ) : (
                  <ParkingListCard
                    key={trip.id}
                    parking={trip}
                    isSelected={isTripSelected(trip)}
                    alwaysOpen={alwaysOpen}
                    handleTripClick={alwaysOpen ? handleTripClick : undefined}
                  />
                )
              )}
            </div>
          </>
        )}
      </Collapse>
    </div>
  );
};

export default TripCard;
