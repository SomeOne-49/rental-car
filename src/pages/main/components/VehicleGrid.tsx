// src/pages/main/components/VehicleGrid.tsx
import { useCallback, useEffect, useRef, useState } from 'react';
import { FormattedMessage } from 'react-intl';
import { searchVehicles, SearchVehicleDTO } from '@/api/cars';
import VehicleCard from './VehicleCard';

interface BookingFilters {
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

interface VehicleGridProps {
  filters: BookingFilters;
  onRentNow: (vehicleId: string) => void;
  searchTriggered?: boolean;
  totalVehicles?: number;
}

const VehicleGrid = ({
  filters,
  onRentNow,
  searchTriggered = false,
  totalVehicles
}: VehicleGridProps) => {
  const [vehicles, setVehicles] = useState<SearchVehicleDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [matchedCount, setMatchedCount] = useState<number | null>(null);
  const [page, setPage] = useState(0);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  const fetchVehicles = useCallback(
    async (requestedPage: number) => {
      const isFirstPage = requestedPage === 0;
      if (isFirstPage) {
        setLoading(true);
      } else {
        setIsLoadingMore(true);
      }
      setError(null);

      try {
        const size = 50;
        const response = await searchVehicles({
          page: requestedPage,
          offset: requestedPage * size,
          size,
          search: filters.search,
          pickUpDate: filters.pickupDate,
          dropOffDate: filters.dropoffDate,
          brand: filters.brand || undefined,
          model: filters.model || undefined,
          fuelType: filters.fuelType || undefined,
          gear: filters.gear || undefined,
          type: filters.type || undefined
        });

        const newData = response.data || [];
        setVehicles((prev) => {
          const updatedVehicles = isFirstPage ? newData : [...prev, ...newData];
          const total = response.totalCount ?? null;
          setMatchedCount(total);
          if (total != null) {
            setHasMore(updatedVehicles.length < total);
          } else {
            setHasMore(newData.length === size);
          }
          return updatedVehicles;
        });
        setPage(requestedPage);
      } catch (err) {
        setError('Failed to fetch vehicles');
        console.error('Error fetching vehicles:', err);
      } finally {
        if (isFirstPage) {
          setLoading(false);
        } else {
          setIsLoadingMore(false);
        }
      }
    },
    [filters]
  );

  // Reset and fetch first page whenever filters or searchTriggered change
  useEffect(() => {
    if (searchTriggered) {
      fetchVehicles(0);
      setMatchedCount(null);
      setHasMore(false);
      setPage(0);
    }
  }, [filters, searchTriggered, fetchVehicles]);

  // IntersectionObserver for infinite scroll
  useEffect(() => {
    if (!searchTriggered || !hasMore) return;
    const sentinel = loadMoreRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const first = entries[0];
        if (first.isIntersecting && !loading && !isLoadingMore) {
          fetchVehicles(page + 1);
        }
      },
      { root: null, rootMargin: '0px', threshold: 0.5 }
    );

    observer.observe(sentinel);
    return () => {
      observer.disconnect();
    };
  }, [searchTriggered, page, loading, isLoadingMore, hasMore, fetchVehicles]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="flex items-center gap-2">
          <div className="spinner"></div>
          <span className="text-gray-600">
            <FormattedMessage id="COMMON.LOADING" defaultMessage="Loading..." />
          </span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button onClick={() => fetchVehicles(0)} className="btn btn-sm btn-light">
            <FormattedMessage id="COMMON.TRY_AGAIN" defaultMessage="Try Again" />
          </button>
        </div>
      </div>
    );
  }

  if (vehicles.length === 0) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          {searchTriggered ? (
            <>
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
            </>
          ) : (
            <>
              <p className="text-gray-600 mb-2">
                <FormattedMessage
                  id="MAIN.VEHICLES.START_SEARCH_PROMPT"
                  defaultMessage="Set your dates and filters, then click search to view vehicles"
                />
              </p>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-end">
        <span className="text-sm text-gray-600" dir="ltr">
          {matchedCount !== null ? matchedCount : vehicles.length} / {totalVehicles ?? '—'}
        </span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {vehicles.map((vehicle) => (
          <VehicleCard
            key={vehicle.vehicleId || vehicle.id}
            vehicle={vehicle}
            onRentNow={() => onRentNow(vehicle.vehicleId || vehicle.id)}
          />
        ))}
      </div>
      <div ref={loadMoreRef} />
      {isLoadingMore && (
        <div className="flex items-center justify-center py-4">
          <div className="flex items-center gap-2">
            <div className="spinner"></div>
            <span className="text-gray-600 text-sm">
              <FormattedMessage id="COMMON.LOADING_MORE" defaultMessage="Loading more..." />
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default VehicleGrid;
