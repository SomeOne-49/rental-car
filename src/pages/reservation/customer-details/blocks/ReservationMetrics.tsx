import React from 'react';
import { FormattedMessage } from 'react-intl';
import { ReservationDetails } from '@/api/reservations';
import { FuelConsumption, Mileage } from '@/assets/svg';

interface ReservationMetricsProps {
  reservation: ReservationDetails;
}

interface MetricCardProps {
  title: string;
  value: string | number;
  unit?: string;
  icon: React.ComponentType;
}

const MetricCard: React.FC<MetricCardProps> = ({ title, value, unit, icon: Icon }) => (
  <div className={`card px-4 py-8`}>
    <div className="text-center">
      <div className="w-fit mx-auto mb-4">
        <Icon />
      </div>
      <h3 className="font-medium text-gray-600 mb-2">
        <FormattedMessage id={title} />
      </h3>
      <div className="text-2xl font-bold text-gray-900">
        {value}
        {unit && <span className="text-lg font-medium text-gray-500 ml-1">{unit}</span>}
      </div>
    </div>
  </div>
);

const ReservationMetrics: React.FC<ReservationMetricsProps> = ({ reservation }) => {
  // Helper function to calculate values safely
  const getValue = (value: number | null | undefined, fallback: string = 'NA'): string => {
    return value !== null && value !== undefined ? value.toString() : fallback;
  };

  // Calculate total allowed mileage
  const totalAllowedMileage =
    reservation.numberOfDays && reservation.dailyAllowedMileage
      ? reservation.numberOfDays * reservation.dailyAllowedMileage
      : null;

  // Calculate fuel difference
  const fuelDifference =
    reservation.fuelStatusAtDropOff && reservation.fuelStatusAtPickup
      ? reservation.fuelStatusAtPickup - reservation.fuelStatusAtDropOff
      : null;

  const metrics = [
    {
      title: 'RESERVATION.PICKUP.MILEAGE',
      icon: Mileage,
      value: getValue(reservation.mileageAtPickup),
      classes: 'w-1/4',
      unit: 'KM'
    },
    {
      title: 'RESERVATION.DROPOFF.MILEAGE',
      icon: Mileage,
      value: getValue(reservation.mileageAtDropOff),
      classes: 'w-1/4',
      unit: 'KM'
    },
    {
      title: 'RESERVATION.DROPOFF.ALLOWED_MILEAGE',
      icon: Mileage,
      value: getValue(totalAllowedMileage),
      classes: 'w-1/4',
      unit: 'KM'
    },
    {
      title: 'RESERVATION.DROPOFF.ADDITIONAL_MILEAGE',
      icon: Mileage,
      value: getValue(reservation.additionalMileageAtDropOff),
      classes: 'w-1/4',
      unit: 'KM'
    },
    {
      title: 'RESERVATION.PICKUP.FUEL_STATUS',
      icon: FuelConsumption,
      value: getValue(reservation.fuelStatusAtPickup),
      classes: 'w-1/3',
      unit: 'L'
    },
    {
      title: 'RESERVATION.DROPOFF.FUEL_STATUS',
      icon: FuelConsumption,
      value: getValue(reservation.fuelStatusAtDropOff),
      classes: 'w-1/3',
      unit: 'L'
    },
    {
      title: 'RESERVATION.DROPOFF.FUEL_DIFFERENCE',
      icon: FuelConsumption,
      value: getValue(fuelDifference),
      classes: 'w-1/3',
      unit: 'L'
    }
  ] as Array<{
    title: string;
    value: string;
    unit?: string;
    icon: React.ComponentType;
    classes: string;
  }>;

  return (
    <div className="flex flex-wrap gap-y-4">
      {metrics.map((metric, index) => (
        <div key={index} className={`px-2 ${metric.classes}`}>
          <MetricCard
            title={metric.title}
            value={metric.value}
            unit={metric.unit}
            icon={metric.icon}
          />
        </div>
      ))}
    </div>
  );
};

export default ReservationMetrics;
