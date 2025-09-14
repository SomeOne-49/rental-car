// src/pages/main/MainPage.tsx
import { useCallback, useEffect, useState } from 'react';
import { FormattedMessage } from 'react-intl';
import { Container, KeenIcon } from '@/components';
import { useAppRouting } from '@/routing/useAppRouting';
import { getVehiclesStats } from '@/api/cars';
import VehicleStatsCards from './components/VehicleStatsCards';
import BookingInfoForm from './components/BookingInfoForm';
import VehicleFilters from './components/VehicleFilters';
import VehicleGrid from './components/VehicleGrid';
import { Toolbar, ToolbarActions, ToolbarHeading, ToolbarPageTitle } from '@/partials/toolbar';
import { Link } from 'react-router';

interface VehicleStats {
  totalVehicles: number;
  availableVehicles: number;
  rentedVehicles: number;
  inMaintenanceVehicles: number;
  unavailableVehicles: number;
}

export interface BookingFilters {
  reservationType: 'DAILY' | 'MONTHLY' | 'YEARLY';
  pickupDate: string;
  dropoffDate: string;
  pickupLocation: string;
  dropoffLocation: string;
  brand?: string;
  model?: string;
  fuelType?: string;
  gear?: string;
  type?: string;
  search?: string;
}
const MainPage = () => {
  const navigate = useAppRouting();
  const [stats, setStats] = useState<VehicleStats>({
    totalVehicles: 0,
    availableVehicles: 0,
    rentedVehicles: 0,
    inMaintenanceVehicles: 0,
    unavailableVehicles: 0
  });

  const [filters, setFilters] = useState<BookingFilters>({
    reservationType: 'DAILY',
    pickupDate: new Date().toISOString().split('T')[0],
    dropoffDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    pickupLocation: '',
    dropoffLocation: '',
    search: ''
  });

  // State to control search results visibility
  const [searchTriggered, setSearchTriggered] = useState(true);

  const fetchStats = useCallback(async () => {
    try {
      const response = await getVehiclesStats({});
      setStats({
        totalVehicles: response.total,
        availableVehicles: response.available,
        rentedVehicles: response.inRent || 0,
        inMaintenanceVehicles: response.inMaintenance || 0,
        unavailableVehicles: response.unavailable || 0
      });
    } catch (error) {
      console.error('Error fetching vehicle stats:', error);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const handleSearch = () => {
    setSearchTriggered(true);
  };

  const handleFiltersChange = (newFilters: BookingFilters, fetchOnChange?: boolean) => {
    setFilters(newFilters);
    setSearchTriggered(fetchOnChange || false);
  };

  const handleRentNow = (vehicleId: string) => {
    // Navigate to AddReservation with pre-filled data
    const searchParams = new URLSearchParams({
      vehicleId,
      pickupDate: filters.pickupDate,
      dropoffDate: filters.dropoffDate,
      typeOfRent: filters.reservationType,
      pickupLocation: filters.pickupLocation,
      dropoffLocation: filters.dropoffLocation
    });
    navigate(`/reservations/add-reservation?${searchParams.toString()}` as any);
  };

  return (
    <Container className="flex flex-col gap-5 lg:gap-6 relative">
      {/* Page Head */}
      <Toolbar>
        <ToolbarHeading>
          <ToolbarPageTitle text={undefined} />
        </ToolbarHeading>
        <ToolbarActions>
          <Link
            type="button"
            className="btn bg-blue-500 btn-lg text-white"
            to={'/reservations/add-reservation'}
          >
            <KeenIcon icon="plus" className="me-2" />
            <FormattedMessage id="MAIN.PAGE.ADD_RESERVATION" defaultMessage="Add Reservation" />
          </Link>
        </ToolbarActions>
      </Toolbar>
      {/* Vehicle Stats */}
      <VehicleStatsCards stats={stats} />

      <div className="sticky top-20 z-40">
        {/* Booking Info Form */}
        <BookingInfoForm
          filters={filters}
          onFiltersChange={handleFiltersChange}
          onSearch={handleSearch}
        />
      </div>

      <div className="flex flex-col gap-4">
        {/* Vehicle Filters and List */}
        <VehicleFilters
          filters={filters}
          onFiltersChange={(filters) => handleFiltersChange(filters, true)}
        />

        {/* Vehicle Grid - Only show if search was triggered */}

        <VehicleGrid
          filters={filters}
          onRentNow={handleRentNow}
          searchTriggered={searchTriggered}
          totalVehicles={stats.totalVehicles}
        />
      </div>
    </Container>
  );
};

export default MainPage;
