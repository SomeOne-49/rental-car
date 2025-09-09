// src/pages/main/MainPage.tsx
import { useCallback, useEffect, useState } from 'react';
import { useIntl, FormattedMessage } from 'react-intl';
import { Container } from '@/components';
import { PageNavbar } from '@/pages/account';
import { Toolbar, ToolbarActions, ToolbarHeading, ToolbarPageTitle } from '@/partials/toolbar';
import { useAppRouting } from '@/routing/useAppRouting';
import { getVehiclesStats } from '@/api/cars';
import VehicleStatsCards from './components/VehicleStatsCards';
import BookingInfoForm from './components/BookingInfoForm';
import VehicleFilters from './components/VehicleFilters';
import VehicleGrid from './components/VehicleGrid';

interface VehicleStats {
  totalVehicles: number;
  availableVehicles: number;
  rentedVehicles: number;
  inMaintenanceVehicles: number;
}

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

const MainPage = () => {
  const intl = useIntl();
  const navigate = useAppRouting();
  const [stats, setStats] = useState<VehicleStats>({
    totalVehicles: 0,
    availableVehicles: 0,
    rentedVehicles: 0,
    inMaintenanceVehicles: 0
  });
  const [filters, setFilters] = useState<BookingFilters>({
    pickupDate: new Date().toISOString().split('T')[0],
    dropoffDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // +3 days
    pickupLocation: 'Airport',
    dropoffLocation: 'Airport',
    search: ''
  });

  const fetchStats = useCallback(async () => {
    try {
      const response = await getVehiclesStats({});
      setStats({
        totalVehicles: response.total,
        availableVehicles: response.available,
        rentedVehicles: response.inRent || 0,
        inMaintenanceVehicles: response.inMaintenance || 0
      });
    } catch (error) {
      console.error('Error fetching vehicle stats:', error);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const handleAddReservation = () => {
    navigate('/reservations/add-reservation');
  };

  const handleRentNow = (vehicleId: string) => {
    // Navigate to AddReservation with pre-filled data
    const searchParams = new URLSearchParams({
      vehicleId,
      pickupDate: filters.pickupDate,
      dropoffDate: filters.dropoffDate,
      pickupLocation: filters.pickupLocation,
      dropoffLocation: filters.dropoffLocation
    });
    navigate(`/reservations/add-reservation?${searchParams.toString()}`);
  };

  return (
    <Container className="flex flex-col gap-5 lg:gap-7.5">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-5 pb-7.5">
        <div className="flex flex-col gap-2">
          <h1 className="text-xl font-semibold leading-none text-gray-900">
            <FormattedMessage id="MAIN.PAGE.TITLE" defaultMessage="Vehicle Booking" />
          </h1>
          <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
            <FormattedMessage
              id="MAIN.PAGE.SUBTITLE"
              defaultMessage="Find and book your perfect vehicle"
            />
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          <button onClick={handleAddReservation} className="btn btn-primary">
            <FormattedMessage id="MAIN.PAGE.ADD_RESERVATION" defaultMessage="Add Reservation" />
          </button>
        </div>
      </div>

      {/* Vehicle Stats */}
      <VehicleStatsCards stats={stats} />

      {/* Booking Info Form */}
      <BookingInfoForm filters={filters} onFiltersChange={setFilters} />

      {/* Vehicle Filters */}
      <VehicleFilters filters={filters} onFiltersChange={setFilters} />

      {/* Vehicle Grid */}
      <VehicleGrid filters={filters} onRentNow={handleRentNow} />
    </Container>
  );
};

export default MainPage;
