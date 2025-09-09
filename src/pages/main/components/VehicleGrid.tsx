// src/pages/main/components/VehicleGrid.tsx
import { useCallback, useEffect, useState } from 'react';
import { FormattedMessage } from 'react-intl';
import { searchVehicles, SearchVehicleDTO } from '@/api/cars';
import VehicleCard from './VehicleCard';

interface BookingFilters {
  pickupDate: string;
  dropoffDate: string;
  pickupLocation: string;
  dropoffLocation: string;
  brand?: string;
  fuelType?: string;
  gear?: string;
  type?: string;
  search: string;
}

interface VehicleGridProps {
  filters: BookingFilters;
  onRentNow: (vehicleId: string) => void;
}

const VehicleGrid = ({ filters, onRentNow }: VehicleGridProps) => {
  const [vehicles, setVehicles] = useState<SearchVehicleDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchVehicles = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await searchVehicles({
        page: 0,
        offset: 0,
        size: 50,
        search: filters.search,
        pickUpDate: filters.pickupDate,
        dropOffDate: filters.dropoffDate,
        brand: filters.brand || undefined,
        fuelType: filters.fuelType || undefined,
        gear: filters.gear || undefined,
        type: filters.type || undefined
      });

      setVehicles(response.data);
    } catch (err) {
      setError('Failed to fetch vehicles');
      console.error('Error fetching vehicles:', err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchVehicles();
  }, [fetchVehicles]);

  if (loading) {
    return (
      <div className="card">
        <div className="card-body">
          <div className="flex items-center justify-center py-20">
            <div className="flex items-center gap-2">
              <div className="spinner"></div>
              <span className="text-gray-600">
                <FormattedMessage id="COMMON.LOADING" defaultMessage="Loading..." />
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card">
        <div className="card-body">
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <p className="text-red-600 mb-4">{error}</p>
              <button onClick={fetchVehicles} className="btn btn-sm btn-light">
                <FormattedMessage id="COMMON.TRY_AGAIN" defaultMessage="Try Again" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (vehicles.length === 0) {
    return (
      <div className="card">
        <div className="card-body">
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <p className="text-gray-600 mb-2">
                <FormattedMessage
                  id="MAIN.VEHICLES.NO_VEHICLES_FOUND"
                  defaultMessage="No vehicles found"
                />
              </p>
              <p className="text-sm text-gray-500">
                <FormattedMessage
                  id="MAIN.VEHICLES.TRY_DIFFERENT_FILTERS"
                  defaultMessage="Try adjusting your search criteria or filters"
                />
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="card-body">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {vehicles.map((vehicle) => (
            <VehicleCard
              key={vehicle.vehicleId}
              vehicle={vehicle}
              onRentNow={() => onRentNow(vehicle.vehicleId)}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default VehicleGrid;
