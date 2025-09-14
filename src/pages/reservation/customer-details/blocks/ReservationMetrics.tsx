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
}

const MetricCard: React.FC<MetricCardProps> = ({ title, value, unit }) => (
  <div className={`card px-4 py-6 !shadow-none text-center h-full justify-between`}>
    <h3 className="text-sm text-gray-600 mb-2">
      <FormattedMessage id={title} />
    </h3>
    <div className="text-xl font-bold text-gray-900">
      {value}
      {unit && <span className="text-lg font-medium text-gray-500 ml-1">{unit}</span>}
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

  const distanceMetrics = [
    {
      title: 'RESERVATION.PICKUP.MILEAGE',
      value: getValue(reservation.mileageAtPickup),
      classes: 'w-1/4',
      unit: 'KM'
    },
    {
      title: 'RESERVATION.DROPOFF.MILEAGE',
      value: getValue(reservation.mileageAtDropOff),
      classes: 'w-1/4',
      unit: 'KM'
    },
    {
      title: 'RESERVATION.DROPOFF.ADDITIONAL_MILEAGE',
      value: getValue(reservation.additionalMileageAtDropOff),
      classes: 'w-1/4',
      unit: 'KM'
    }
  ] as Array<{
    title: string;
    value: string;
    unit?: string;
    classes: string;
  }>;
  const fuelMetrics = [
    {
      title: 'RESERVATION.PICKUP.FUEL_STATUS',
      value: getValue(reservation.fuelStatusAtPickup),
      classes: 'w-1/3',
      unit: 'L'
    },
    {
      title: 'RESERVATION.DROPOFF.FUEL_STATUS',
      value: getValue(reservation.fuelStatusAtDropOff),
      classes: 'w-1/3',
      unit: 'L'
    }
    // {
    //   title: 'RESERVATION.DROPOFF.FUEL_DIFFERENCE',
    //   value: getValue(fuelDifference),
    //   classes: 'w-1/3',
    //   unit: 'L'
    // }
  ] as Array<{
    title: string;
    value: string;
    unit?: string;
    classes: string;
  }>;

  return (
    <div className="grid grid-cols-3 gap-3">
      <div className="card p-4 col-span-2">
        <div className="flex pb-4 mb-4 border-b border-gray-500 justify-between items-center">
          <div className="flex items-center gap-2">
            <Mileage size={50} />
            <h3 className="font-semibold text-gray-600">
              <FormattedMessage id="COMMON.MILEAGE" />
            </h3>
          </div>
          <div className="flex gap-1 flex-col">
            <h4 className="text-xl font-bold text-end">{getValue(totalAllowedMileage)}</h4>
            <span className="text-sm text-gray-600 dark:text-300">
              <FormattedMessage id="RESERVATION.DROPOFF.ALLOWED_MILEAGE" />
            </span>
          </div>
        </div>
        <div className="flex gap-3">
          {distanceMetrics.map((metric, index) => (
            <div key={index} className={`flex-1 ${metric.classes}`}>
              <MetricCard title={metric.title} value={metric.value} unit={metric.unit} />
            </div>
          ))}
        </div>
      </div>
      <div className="card p-4">
        <div className="flex pb-4 mb-4 border-b border-gray-500 justify-between items-center">
          <div className="flex items-center gap-2">
            <FuelConsumption size={50} />
            <h3 className="font-semibold text-gray-600">
              <FormattedMessage id="COMMON.FUEL" />
            </h3>
          </div>
          <div className="flex gap-1 flex-col">
            <h4 className="text-xl font-bold text-end">{getValue(fuelDifference)}</h4>
            <span className="text-sm text-gray-600 dark:text-300">
              <FormattedMessage id="RESERVATION.DROPOFF.FUEL_DIFFERENCE" />
            </span>
          </div>
        </div>
        <div className="flex gap-3">
          {fuelMetrics.map((metric, index) => (
            <div key={index} className={`flex-1 ${metric.classes}`}>
              <MetricCard title={metric.title} value={metric.value} unit={metric.unit} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ReservationMetrics;
