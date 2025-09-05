import { Trip } from '@/api/trips';
import { formatInTimeZone } from 'date-fns-tz';
import { useAuthContext } from '@/auth';
import clsx from 'clsx';
import { HalfCircleProgressBar } from '@/components';
import { useAnimationContext } from '../providers/AnimationContext';
import { useTripsContext } from '../providers/TripsContext';

type TripListCardProps = {
  trip: Trip;
  isSelected: boolean;
  alwaysOpen?: boolean;
  handleTripClick?: (trip: Trip) => void;
};

export default function TripListCard({
  trip,
  isSelected,
  alwaysOpen = false,
  handleTripClick
}: TripListCardProps) {
  const { currentUser } = useAuthContext();
  const { stop } = useAnimationContext();
  const { selectedTrip, setSelectedTrip } = useTripsContext();

  const timezone = currentUser?.timezone || 'UTC';

  const handleClick = () => {
    stop();
    if (alwaysOpen && handleTripClick) {
      handleTripClick(trip);
    } else {
      setSelectedTrip(selectedTrip === trip ? undefined : trip);
    }
  };

  return (
    <div
      key={trip.id}
      data-selected={isSelected}
      className={clsx(
        'rounded-lg border p-2 h-full flex justify-center items-center cursor-pointer',
        isSelected
          ? 'border-green-500 bg-green-100 dark:border-green-500 dark:bg-green-500/20'
          : 'border-green-100 bg-green-50 dark:border-green-500/10 dark:bg-green-500/10'
      )}
      onClick={handleClick}
      onKeyDown={(e) => e.key === 'Enter' && handleClick()}
      tabIndex={0}
      role="checkbox"
      aria-pressed={isSelected}
    >
      <div className="flex items-center gap-2">
        <div className="flex gap-2 items-center">
          <div className="flex-col gap-2 items-center justify-center w-16 me-1">
            <div className="flex gap-1 items-center text-sm text-nowrap dark:text-white">
              {trip.mileage.toFixed(2)} KM
            </div>
            <div className="text-xs text-gray-600 text dark:text-white/80">
              {trip.formattedTotalDuration.replace(/\s\d+\s\w+$/, '')}
            </div>
          </div>
          <div className="flex flex-col justify-center items-center gap-1">
            <div className="size-4 rounded-full border-green-500 bg-white border-4" />
            <div className="w-1 rounded-full h-14 bg-neutral-300/50 grow" />
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <div className="text-sm font-medium dark:text-white">
            {formatInTimeZone(trip.startDate, timezone, 'yyyy/MM/dd')}
          </div>
          <div className="text-xs text-gray-600 dark:text-white/80">
            {formatInTimeZone(trip.startDate, timezone, 'HH:mm:ss')}
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <div className="text-sm font-medium dark:text-white">
            {formatInTimeZone(trip.endDate, timezone, 'yyyy/MM/dd')}
          </div>
          <div className="text-xs text-gray-600 dark:text-white/80">
            {formatInTimeZone(trip.endDate, timezone, 'HH:mm:ss')}
          </div>
        </div>
        <div className="flex flex-col items-center justify-center w-[85px]">
          <HalfCircleProgressBar
            value={trip.maxSpeed}
            maxValue={160}
            unit="Km/h"
            animated={false}
          />
        </div>
      </div>
    </div>
  );
}
