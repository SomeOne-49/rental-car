import { Popup } from 'react-leaflet';
import { formatInTimeZone } from 'date-fns-tz';
import { useAuthContext } from '@/auth';
import { Trip } from '@/api/trips';

export const TripParkingPopup = ({ parking }: { parking: Trip }) => {
  const { currentUser } = useAuthContext();
  const timezone = currentUser?.timezone || 'UTC';

  return (
    <Popup>
      <div className="p-2">
        <h4 className="font-semibold text-sm mb-2">Parking Details</h4>
        <div className="text-xs space-y-1">
          <div>Duration: {parking.formattedTotalDuration}</div>
          <div>Start: {formatInTimeZone(parking.startDate, timezone, 'yyyy/MM/dd HH:mm:ss')}</div>
          <div>End: {formatInTimeZone(parking.endDate, timezone, 'yyyy/MM/dd HH:mm:ss')}</div>
        </div>
      </div>
    </Popup>
  );
};
