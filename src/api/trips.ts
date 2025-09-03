import { axios } from './axios';
import { OffsetBounds } from './common';
import { ResponseModel } from './response';

interface TripGroupsDTO {
  [key: string]: TripDTO[];
}

interface TripDTO {
  id: string;
  ident: string;
  intervalType: string;
  startTime: string;
  endTime: string;
  startLatitude: number;
  startLongitude: number;
  endLatitude: number;
  endLongitude: number;
  totalDistance: number;
  formattedTotalDistance: string;
  pointsList: TripPoint[];
  totalDuration: number;
  formatedTotalDuration: string;
  maxSpeed: number;
  averageSpeed: string;
  route: string;
  totalIdling: number | null;
}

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

export interface SearchTripsParams {
  query: string;
  startDate?: string;
  endDate?: string;
  startTime?: string;
  endTime?: string;
  offset?: OffsetBounds;
  intervalType: IntervalType;
}

interface NewTripDTO {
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

export interface NewSearchTripsParams {
  date: string;
  time: string;
  ident: string;
  intervalType: IntervalType;
  vehicleId?: string;
  sort?: string;
}

export const TRIPS_PAGE_SIZE = 20;

export const searchTrips = async ({
  query,
  startDate,
  endDate,
  startTime,
  endTime,
  offset,
  intervalType = IntervalType.Trip
}: SearchTripsParams): Promise<TripGroup[]> => {
  const trips = await axios.get<ResponseModel<TripGroupsDTO>>('/api/intervals/search', {
    params: {
      ident: query,
      startDate: startDate,
      endDate: endDate,
      startTime: startTime,
      endTime: endTime,
      intervalType,
      sort: 'startTime,desc',
      page: offset ? Math.ceil(offset.start / TRIPS_PAGE_SIZE) : 0,
      size: offset ? offset.end - offset.start : TRIPS_PAGE_SIZE
    }
  });

  return Object.entries(trips.data.result).map(([date, tripGroup]) => ({
    id: date,
    date: new Date(date),
    trips: tripGroup
      .map((trip) => ({
        id: trip.id,
        imei: trip.ident,
        startDate: new Date(trip.startTime),
        endDate: new Date(trip.endTime),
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
      }))
      .sort((a, b) => a.startDate.getTime() - b.startDate.getTime())
  }));
};

export const newSearchTrips = async ({
  date,
  time,
  ident,
  intervalType = IntervalType.Trip,
  vehicleId,
  sort = 'createdAt,desc'
}: NewSearchTripsParams): Promise<TripGroup[]> => {
  const response = await axios.get<ResponseModel<NewTripDTO[]>>('/api/intervals/new-search', {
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
    const dateKey = tripDate.toISOString().slice(0, 10);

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
