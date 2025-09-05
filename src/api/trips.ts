import { axios } from './axios';
import { ResponseModel } from './response';

export interface TripPoint {
  latitude: number;
  longitude: number;
  timestamp: number;
  speed: number;
  direction: number;
}

export interface Trip {
  id: string;
  imei: string;
  startDate: Date;
  endDate: Date;
  mileage: number;
  maxSpeed: number;
  path: TripPath[];
  startLatitude: number;
  startLongitude: number;
  formattedTotalDuration: string;
  totalDuration: number;
  totalIdling: number | null;
}

export interface TripPath {
  tripId: string;
  latitude: number;
  longitude: number;
  direction: number;
  speed: number;
  timestamp: Date;
}

export interface TripGroup {
  id: string;
  trips: Trip[];
  date: Date;
}

export enum IntervalType {
  Trip = 'TRIP',
  Parking = 'PARKING'
}

interface TripDTO {
  id: string;
  ident: string;
  deviceId: string;
  vehiclePlate: string;
  vehicleId: string;
  userId: string | null;
  intervalType: string;
  startTime: number;
  endTime: number;
  startLatitude: number;
  startLongitude: number;
  endLatitude: number;
  endLongitude: number;
  pointsList: TripPoint[];
  totalDistance: number;
  foramtedTotalDistance: string; // Note: keeping original typo from API
  totalDuration: number;
  formatedTotalDuration: string; // Note: keeping original typo from API
  totalIdling: number;
  formatedTotalIdling: string;
  maxSpeed: number;
  formatedMaxSpeed: string;
  averageSpeed: number;
  formatedAverageSpeed: string;
  route: string;
  createdAt: string;
  updatedAt: string;
}

export interface SearchTripsParams {
  date: string;
  time: string;
  ident: string;
  intervalType: IntervalType;
  vehicleId?: string;
  sort?: string;
}

export const TRIPS_PAGE_SIZE = 20;

export const searchTrips = async ({
  date,
  time,
  ident,
  intervalType = IntervalType.Trip,
  vehicleId,
  sort = 'createdAt,desc'
}: SearchTripsParams): Promise<TripGroup[]> => {
  const response = await axios.get<ResponseModel<TripDTO[]>>('/api/intervals/new-search', {
    params: {
      date,
      time,
      ident,
      intervalType,
      vehicleId,
      sort
    }
  });

  const trips = response.data.result;

  // Group trips by date since the new API returns a flat array
  const groupedByDate: Record<string, Trip[]> = {};

  trips.forEach((trip) => {
    const tripDate = new Date(trip.startTime * 1000);
    const year = tripDate.getFullYear();
    const month = String(tripDate.getMonth() + 1).padStart(2, '0');
    const day = String(tripDate.getDate()).padStart(2, '0');
    const dateKey = `${year}-${month}-${day}`;

    if (!groupedByDate[dateKey]) {
      groupedByDate[dateKey] = [];
    }

    const convertedTrip: Trip = {
      id: trip.id,
      imei: trip.ident,
      startDate: new Date(trip.startTime * 1000),
      endDate: new Date(trip.endTime * 1000),
      mileage: trip.totalDistance,
      maxSpeed: trip.maxSpeed,
      path: trip.pointsList.map((point) => ({
        tripId: trip.id,
        latitude: point.latitude,
        longitude: point.longitude,
        direction: point.direction,
        speed: point.speed,
        timestamp: new Date(point.timestamp * 1000)
      })),
      startLatitude: trip.startLatitude,
      startLongitude: trip.startLongitude,
      formattedTotalDuration: trip.formatedTotalDuration,
      totalDuration: trip.totalDuration,
      totalIdling: trip.totalIdling
    };

    groupedByDate[dateKey].push(convertedTrip);
  });

  // Convert to TripGroup[] format
  return Object.entries(groupedByDate).map(([dateKey, trips]) => ({
    id: dateKey,
    date: new Date(dateKey),
    trips: trips.sort((a, b) => a.startDate.getTime() - b.startDate.getTime())
  }));
};

export const getFirstTripDate = async (vehicleId: string): Promise<Date | null> => {
  const response = await axios.get<ResponseModel<number | null>>(
    '/api/intervals/find_first_interval_date',
    {
      params: { vehicleId }
    }
  );

  return response.data.result ? new Date(response.data.result * 1000) : null;
};
