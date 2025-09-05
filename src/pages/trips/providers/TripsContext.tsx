import { MonitoringVehicleDTO } from '@/api/devices';
import { IntervalType, searchTrips, Trip, TripGroup, TripPath } from '@/api/trips';
import {
  createContext,
  PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState
} from 'react';
import { useSearchParams } from 'react-router-dom';
import { useGetMonitoringVehicles } from '@/api/hooks/deviceHooks';

interface TripsContextProps {
  selectedVehicle: MonitoringVehicleDTO | null;
  setSelectedVehicle: (vehicle: MonitoringVehicleDTO | null) => void;
  searchDeviceQuery: string;
  setSearchDeviceQuery: (query: string) => void;
  startDate?: string;
  setStartDate: (date: string | undefined) => void;
  endDate?: string;
  setEndDate: (date: string | undefined) => void;
  search: () => void;

  dateTime?: string;
  setDateTime: (dateTime: string | undefined) => void;

  trips: TripGroup[];
  selectedTrip?: TripGroup | Trip;
  setSelectedTrip: (trip?: TripGroup | Trip) => void;
  originalTripGroup?: TripGroup;
  setOriginalTripGroup?: (tripGroup?: TripGroup) => void;
  path?: TripPath[];
  intervalType: IntervalType;
  setIntervalType: (intervalType: IntervalType) => void;
  loading: boolean;
  perDateTrips: Record<string, TripGroup | null>;
  perDateLoading: Record<string, boolean>;
  fetchTripsForDate: (date: Date) => Promise<void>;
  selectedTrips: Trip[];
  setSelectedTrips: (trips: Trip[]) => void;
  handleTripSelection: (trip: Trip) => void;
  handleSelectAll: () => void;
  handleDeselectAll: () => void;
}

// eslint-disable-next-line react-refresh/only-export-components
export const TripsContext = createContext<TripsContextProps>({
  selectedVehicle: null,
  setSelectedVehicle: () => {},
  searchDeviceQuery: '',
  setSearchDeviceQuery: () => {},
  startDate: undefined,
  setStartDate: () => {},
  endDate: undefined,
  setEndDate: () => {},
  search: () => {},
  dateTime: undefined,
  setDateTime: () => {},
  trips: [],
  setSelectedTrip: () => {},
  originalTripGroup: undefined,
  setOriginalTripGroup: () => {},
  intervalType: IntervalType.Trip,
  setIntervalType: () => {},
  loading: false,
  perDateTrips: {},
  perDateLoading: {},
  fetchTripsForDate: () => Promise.resolve(),
  selectedTrips: [],
  setSelectedTrips: (trips: Trip[]) => {},
  handleTripSelection: (trip: Trip) => {},
  handleSelectAll: () => {},
  handleDeselectAll: () => {}
});

export const TripsProvider = ({ children }: PropsWithChildren) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedTrip, setSelectedTrip] = useState<TripGroup | Trip>();
  const [selectedVehicle, setSelectedVehicle] = useState<MonitoringVehicleDTO | null>(null);
  const [originalTripGroup, setOriginalTripGroup] = useState<TripGroup>();
  const [path, setPath] = useState<TripPath[]>();

  const [searchDeviceQuery, setSearchDeviceQuery] = useState(searchParams.get('device') ?? '');
  const [localStartDate, setLocalStartDate] = useState(searchParams.get('startDate') || undefined);
  const [localEndDate, setLocalEndDate] = useState(searchParams.get('endDate') || undefined);

  const [localDateTime, setLocalDateTime] = useState(searchParams.get('dateTime') || undefined);

  const [localIntervalType, setLocalIntervalType] = useState<IntervalType>(() => {
    const paramIntervalType = searchParams.get('intervalType');
    if (paramIntervalType === IntervalType.Parking) {
      return IntervalType.Parking;
    }
    return IntervalType.Trip;
  });

  const formValuesRef = useRef({
    device: searchDeviceQuery,
    startDate: localStartDate,
    endDate: localEndDate,
    dateTime: localDateTime,
    intervalType: localIntervalType
  });

  useEffect(() => {
    formValuesRef.current = {
      device: searchDeviceQuery,
      startDate: localStartDate,
      endDate: localEndDate,
      dateTime: localDateTime,
      intervalType: localIntervalType
    };
  }, [searchDeviceQuery, localStartDate, localEndDate, localDateTime, localIntervalType]);

  const [trips, setTrips] = useState<TripGroup[]>([]);
  const [loading, setLoading] = useState(false);
  const [perDateTrips, setPerDateTrips] = useState<Record<string, TripGroup | null>>({});
  const [perDateLoading, setPerDateLoading] = useState<Record<string, boolean>>({});

  const search = useCallback(async () => {
    setLoading(true);
    setTrips([]);

    try {
      const { device, dateTime, intervalType } = formValuesRef.current;

      if (!device || !dateTime) {
        setTrips([]);
        return;
      }

      // Parse datetime-local format (YYYY-MM-DDTHH:mm) to date and time
      const [date, time] = dateTime.split('T');
      const fullTime = time ? `${time}:00` : '00:00:00'; // Add seconds if not present

      setSearchParams(
        (params) => {
          if (!device) {
            params.delete('device');
          } else {
            params.set('device', device);
          }

          if (!dateTime) {
            params.delete('dateTime');
          } else {
            params.set('dateTime', dateTime);
          }

          // Set intervalType in URL params
          params.set('intervalType', intervalType);

          return params;
        },
        { replace: true }
      );

      const trips = await searchTrips({
        date,
        time: fullTime,
        ident: device,
        intervalType,
        vehicleId: selectedVehicle?.vehicleId
      });

      setTrips(trips);
    } catch (error) {
      console.error('search failed:', error);
      setTrips([]);
    } finally {
      setLoading(false);
    }
  }, [setSearchParams, selectedVehicle]);

  const fetchTripsForDate = useCallback(
    async (date: Date) => {
      const key = date.toISOString().slice(0, 10);
      if (perDateTrips[key] !== undefined) return;
      setPerDateLoading((prev) => ({ ...prev, [key]: true }));
      try {
        const { device, intervalType } = formValuesRef.current;
        const trips = await searchTrips({
          date: key,
          time: '00:00:00',
          ident: device,
          intervalType
        });
        setPerDateTrips((prev) => ({ ...prev, [key]: trips[0] || { id: key, date, trips: [] } }));
      } catch {
        setPerDateTrips((prev) => ({ ...prev, [key]: { id: key, date, trips: [] } }));
      } finally {
        setPerDateLoading((prev) => ({ ...prev, [key]: false }));
      }
    },
    [perDateTrips]
  );

  const computePath = useCallback(
    (selectedTrip: TripGroup | Trip | undefined, intervalType: IntervalType) => {
      if (!selectedTrip) {
        return undefined;
      }

      if (intervalType === IntervalType.Parking) {
        if ('trips' in selectedTrip) {
          const firstParking = selectedTrip.trips[0];
          return [
            {
              tripId: firstParking.id,
              latitude: firstParking.startLatitude ?? 0,
              longitude: firstParking.startLongitude ?? 0,
              timestamp: firstParking.startDate,
              direction: 0,
              speed: 0
            }
          ];
        } else {
          return [
            {
              tripId: selectedTrip.id,
              latitude: selectedTrip.startLatitude ?? 0,
              longitude: selectedTrip.startLongitude ?? 0,
              timestamp: selectedTrip.startDate,
              direction: 0,
              speed: 0
            }
          ];
        }
      }

      const pathesMap: Record<number, TripPath> = {};

      if ('trips' in selectedTrip) {
        const pathes = selectedTrip.trips.map((trip) => trip.path).flat();
        pathes.forEach((path) => {
          pathesMap[path.timestamp.getTime()] = path;
        });
      } else {
        selectedTrip.path.forEach((path) => {
          pathesMap[path.timestamp.getTime()] = path;
        });
      }

      return Object.values(pathesMap).sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    },
    []
  );

  // Update path when selected trip changes
  useEffect(() => {
    setPath(computePath(selectedTrip, localIntervalType));
  }, [selectedTrip, localIntervalType, computePath]);

  // Reset selection when interval type changes
  const handleIntervalTypeChange = useCallback((newIntervalType: IntervalType) => {
    setLocalIntervalType(newIntervalType);
    setSelectedTrip(undefined);
    setTrips([]);
  }, []);

  const { data: devices } = useGetMonitoringVehicles();

  // Initialize from URL params on mount
  useEffect(() => {
    const initializeFromUrl = async () => {
      const deviceFromUrl = searchParams.get('device');
      const startDateFromUrl = searchParams.get('startDate');
      const endDateFromUrl = searchParams.get('endDate');
      const dateTimeFromUrl = searchParams.get('dateTime');

      if (deviceFromUrl && !selectedVehicle) {
        try {
          const matchingDevice = devices?.find((device) => device.ident === deviceFromUrl);

          if (matchingDevice) {
            setSelectedVehicle(matchingDevice);
            setSearchDeviceQuery(deviceFromUrl);

            if (startDateFromUrl) setLocalStartDate(startDateFromUrl);
            if (endDateFromUrl) setLocalEndDate(endDateFromUrl);
            if (dateTimeFromUrl) setLocalDateTime(dateTimeFromUrl);

            setTimeout(() => search(), 100);
          }
        } catch (error) {
          console.error('Error initializing from URL params:', error);
        }
      }
    };

    initializeFromUrl();
  }, [devices]);

  const [selectedTrips, setSelectedTrips] = useState<Trip[]>([]);
  const handleTripSelection = useCallback((trip: Trip) => {
    setSelectedTrips((prev) => {
      const exists = prev.find((t) => t.id === trip.id);
      const newSelectedTrips = exists ? prev.filter((t) => t.id !== trip.id) : [...prev, trip];

      // تحديث selectedTrip للـ playback
      if (newSelectedTrips.length > 0) {
        setSelectedTrip({
          id: `selected-${Date.now()}`,
          date: newSelectedTrips[0].startDate,
          trips: newSelectedTrips
        });
      } else {
        setSelectedTrip(undefined);
      }

      return newSelectedTrips;
    });
  }, []);

  const handleSelectAll = useCallback(() => {
    const allTrips = trips.flatMap((group) => group?.trips || []);
    setSelectedTrips(allTrips);
    if (allTrips.length > 0) {
      setSelectedTrip({
        id: `selected-all-${Date.now()}`,
        date: trips[0]?.date || new Date(),
        trips: allTrips
      });
    }
  }, [trips]);

  const handleDeselectAll = useCallback(() => {
    setSelectedTrips([]);
    setSelectedTrip(undefined);
  }, []);

  // تنظيف الاختيارات عند تغيير intervalType
  useEffect(() => {
    setSelectedTrips([]);
    setSelectedTrip(undefined);
  }, [localIntervalType]);

  return (
    <TripsContext.Provider
      value={{
        selectedVehicle,
        setSelectedVehicle,
        searchDeviceQuery,
        setSearchDeviceQuery,
        startDate: localStartDate,
        setStartDate: setLocalStartDate,
        endDate: localEndDate,
        setEndDate: setLocalEndDate,
        search,

        dateTime: localDateTime,
        setDateTime: setLocalDateTime,

        trips,
        selectedTrip,
        setSelectedTrip,
        originalTripGroup,
        setOriginalTripGroup,
        path,
        intervalType: localIntervalType,
        setIntervalType: handleIntervalTypeChange,
        loading,
        perDateTrips,
        perDateLoading,
        fetchTripsForDate,

        selectedTrips,
        setSelectedTrips,
        handleTripSelection,
        handleSelectAll,
        handleDeselectAll
      }}
    >
      {children}
    </TripsContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useTripsContext = () => {
  return useContext(TripsContext);
};
