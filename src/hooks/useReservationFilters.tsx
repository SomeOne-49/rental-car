import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';

export interface ReservationFilters {
  status?: string;
  pickUpDateFrom?: string;
  pickUpDateTo?: string;
  dropOffDateFrom?: string;
  dropOffDateTo?: string;
  dateFilter?: string;
}

export function useReservationFilters() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState<ReservationFilters>(() => {
    const initialFilters: ReservationFilters = {};
    searchParams.forEach((value, key) => {
      if (key in initialFilters) {
        initialFilters[key as keyof ReservationFilters] = value;
      }
    });
    return initialFilters;
  });

  useEffect(() => {
    const currentFilters: ReservationFilters = {};
    searchParams.forEach((value, key) => {
      if (
        key === 'status' ||
        key === 'pickUpDateFrom' ||
        key === 'pickUpDateTo' ||
        key === 'dropOffDateFrom' ||
        key === 'dropOffDateTo'
      ) {
        currentFilters[key as keyof ReservationFilters] = value;
      }
    });

    setFilters((prevFilters) => {
      const hasChanged =
        Object.keys(currentFilters).length !== Object.keys(prevFilters).length ||
        Object.entries(currentFilters).some(
          ([key, value]) => prevFilters[key as keyof ReservationFilters] !== value
        );

      return hasChanged ? currentFilters : prevFilters;
    });
  }, [searchParams]);

  const updateFilters = (newFilters: ReservationFilters) => {
    const cleanFilters = Object.fromEntries(
      Object.entries(newFilters).filter(([, value]) => value != null && value !== '')
    );
    setFilters(cleanFilters);

    setSearchParams(
      (prevParams) => {
        const newParams = new URLSearchParams(prevParams);
        // Remove existing filter params
        Object.keys(filters).forEach((key) => newParams.delete(key));
        // Add new filter params
        Object.entries(cleanFilters).forEach(([key, value]) => {
          if (value) {
            newParams.set(key, value);
          }
        });
        return newParams;
      },
      { replace: true }
    );
  };

  const resetFilters = () => {
    setFilters({});
    setSearchParams(
      (prevParams) => {
        const newParams = new URLSearchParams(prevParams);
        Object.keys(filters).forEach((key) => newParams.delete(key));
        return newParams;
      },
      { replace: true }
    );
  };

  const getDataGridFilters = useCallback(
    () =>
      Object.entries(filters).map(([key, value]) => ({
        id: key,
        value
      })),
    [filters]
  );

  const getActiveFiltersCount = useCallback(
    () => Object.values(filters).filter((value) => value && value !== '').length,
    [filters]
  );

  return {
    filters,
    updateFilters,
    resetFilters,
    getDataGridFilters,
    getActiveFiltersCount
  };
}
