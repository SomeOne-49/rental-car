import { Marker, Polyline, useMap } from 'react-leaflet';
import 'leaflet-rotatedmarker';
import { toAbsoluteUrl } from '@/utils';
import L from 'leaflet';
import { useTripsContext } from '../providers/TripsContext';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { RotatableMarker } from '@/pages/monitoring/blocks/RotatableMarker';
import { useAnimationContext } from '../providers/AnimationContext';
import { getColor } from './PolylineColors';
import { useLanguage } from '@/i18n';
import { IntervalType, Trip } from '@/api/trips';
import ParkingMarker from '@/pages/replay/components/ParkingMarker';
import { renderToString } from 'react-dom/server';
import { TripParkingPopup } from './ParkingPopup';
import MarkerClusterGroup from 'react-leaflet-cluster';

export const TripsLayer = () => {
  const { isRTL } = useLanguage();
  const map = useMap();
  const { path, selectedTrip, intervalType, selectedTrips } = useTripsContext();
  const prevSelectedTripsRef = useRef<Trip[]>([]);

  const createParkingIcon = useCallback(() => {
    const svgString = renderToString(<ParkingMarker color={'#FF0000'} />);
    return L.divIcon({
      html: svgString,
      className: '',
      iconSize: [30, 31],
      iconAnchor: [15, 31]
    });
  }, []);

  const selectedParkings = useMemo(() => {
    if (intervalType !== IntervalType.Parking) return null;
    return selectedTrips;
  }, [selectedTrips, intervalType]);

  const trips = useMemo(() => {
    if (!selectedTrip) {
      return [];
    }
    if ('trips' in selectedTrip) {
      return selectedTrip.trips;
    }
    return [selectedTrip];
  }, [selectedTrip]);
  const { currentPointIndex, messagePoints } = useAnimationContext();
  const bounds = useMemo(() => {
    if (!path || path.length === 0) {
      return undefined;
    }
    const latLng = L.latLng([path[0].latitude, path[0].longitude]);
    return path.reduce(
      (acc, point) => acc.extend([point.latitude, point.longitude]),
      L.latLngBounds(latLng, latLng)
    );
  }, [path]);

  const allBounds = useMemo(() => {
    if (!selectedTrips || selectedTrips.length === 0) return undefined;

    let bounds: L.LatLngBounds | undefined = undefined;

    if (intervalType === IntervalType.Parking) {
      selectedTrips.forEach((parking, index) => {
        const latLng = L.latLng([parking.startLatitude, parking.startLongitude]);
        if (index === 0) {
          bounds = L.latLngBounds(latLng, latLng);

          if (selectedTrips.length === 1) {
            const padding = 0.01; // 1km
            bounds.extend([parking.startLatitude + padding, parking.startLongitude + padding]);
            bounds.extend([parking.startLatitude - padding, parking.startLongitude - padding]);
          }
        } else {
          bounds!.extend(latLng);
        }
      });
    } else {
      const allPoints: [number, number][] = [];
      selectedTrips.forEach((trip) => {
        trip.path.forEach((point) => {
          allPoints.push([point.latitude, point.longitude]);
        });
      });

      if (allPoints.length > 0) {
        bounds = L.latLngBounds(allPoints);
      }
    }

    return bounds;
  }, [selectedTrips, intervalType]);

  const hasSelectionChanged = useCallback(() => {
    const prevIds = prevSelectedTripsRef.current.map((t) => t.id);
    const currentIds = selectedTrips.map((t) => t.id);

    return (
      prevIds.length !== currentIds.length ||
      prevIds.some((id) => !currentIds.includes(id)) ||
      currentIds.some((id) => !prevIds.includes(id))
    );
  }, [selectedTrips]);

  const icon = useMemo(
    () =>
      L.icon({
        iconUrl: toAbsoluteUrl('/media/icons/car-marker-green.png'),
        iconSize: [20, 20],
        iconAnchor: [10, 10]
      }),
    []
  );

  const iconStartTrip = useMemo(
    () =>
      L.icon({
        iconUrl: toAbsoluteUrl('/media/icons/trip-start.svg'),
        iconSize: [30, 30],
        iconAnchor: [15, 15]
      }),
    []
  );

  const iconEndTrip = useMemo(
    () =>
      L.icon({
        iconUrl: toAbsoluteUrl('/media/icons/trip-end.svg'),
        iconSize: [30, 30],
        iconAnchor: [15, 30]
      }),
    []
  );

  const currentPosition = useMemo(() => {
    if (!messagePoints || messagePoints.length === 0 || currentPointIndex >= messagePoints.length) {
      return null;
    }
    const point = messagePoints[currentPointIndex];
    return {
      latLng: L.latLng(point.latitude, point.longitude),
      direction: point.direction,
      speed: point.speed
    };
  }, [messagePoints, currentPointIndex]);

  useEffect(() => {
    if (hasSelectionChanged()) {
      prevSelectedTripsRef.current = [...selectedTrips];
    }

    if (!allBounds || selectedTrips.length === 0) return;

    map.flyToBounds(allBounds, {
      padding: [100, 100],
      paddingTopLeft: isRTL() ? [100, 20] : [300, 20],
      paddingBottomRight: isRTL() ? [300, 20] : [100, 20]
    });
  }, [allBounds, isRTL, map, selectedTrips, hasSelectionChanged]);

  useEffect(() => {
    if (selectedTrips.length > 1) {
      console.log('Skipping regular zoom - multiple selections active');
      return;
    }

    if (!bounds) {
      return;
    }
    map.flyToBounds(
      bounds,
      isRTL()
        ? { paddingTopLeft: [100, 20], paddingBottomRight: [300, 20] }
        : { paddingTopLeft: [300, 20], paddingBottomRight: [100, 20] }
    );
  }, [bounds, isRTL, map, selectedTrips.length]);

  if (!path) {
    return null;
  }

  if (intervalType === IntervalType.Parking) {
    if (selectedParkings && selectedParkings.length > 0) {
      return (
        <MarkerClusterGroup
          chunkedLoading
          removeOutsideVisibleBounds
          maxClusterRadius={30}
          disableClusteringAtZoom={22}
          animate={false}
          spiderfyOnMaxZoom={true}
          spiderfyOnEveryZoom={true}
          zoomToBoundsOnClick={false}
          spiderfyDistanceMultiplier={0.1}
          showCoverageOnHover={true}
          polygonOptions={{
            fillColor: '#ffffff',
            color: '#000000',
            weight: 1,
            opacity: 1,
            fillOpacity: 0.3
          }}
        >
          {selectedParkings.map((parking) => (
            <Marker
              key={parking.id}
              position={[parking.startLatitude, parking.startLongitude]}
              icon={createParkingIcon()}
            >
              <TripParkingPopup parking={parking} />
            </Marker>
          ))}
        </MarkerClusterGroup>
      );
    }

    if (path && path.length > 0) {
      return (
        <Marker
          position={[path[0].latitude, path[0].longitude]}
          icon={createParkingIcon()}
          title={`Parking from ${path[0].timestamp.toLocaleString()}`}
        />
      );
    }

    return null;
  }

  return (
    <>
      {trips.map((trip) => (
        <Polyline
          key={trip.id}
          pathOptions={{ color: getColor(trip.id) }}
          positions={trip.path.map((point) => [point.latitude, point.longitude])}
        />
      ))}
      {path && path.length > 1 && (
        <>
          <Marker position={[path[0].latitude, path[0].longitude]} icon={iconStartTrip} />
          <Marker
            position={[path[path.length - 1].latitude, path[path.length - 1].longitude]}
            icon={iconEndTrip}
          />
        </>
      )}
      {currentPosition && (
        <RotatableMarker
          position={currentPosition.latLng}
          icon={icon}
          rotationAngle={currentPosition.direction}
        />
      )}
    </>
  );
};
