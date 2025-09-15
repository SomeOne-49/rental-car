import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';

export interface VehicleFilters {
  status?: string;
}

export function useVehicleFilters() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState<VehicleFilters>(() => {
    const initialFilters: VehicleFilters = {};
    searchParams.forEach((value, key) => {
      if (key in initialFilters || key === 'status') {
        initialFilters[key as keyof VehicleFilters] = value;
      }
    });
    return initialFilters;
  });

  useEffect(() => {
    const currentFilters: VehicleFilters = {};
    searchParams.forEach((value, key) => {
      if (key === 'status') {
        currentFilters[key as keyof VehicleFilters] = value;
      }
    });

    setFilters((prevFilters) => {
      const hasChanged =
        Object.keys(currentFilters).length !== Object.keys(prevFilters).length ||
        Object.entries(currentFilters).some(
          ([key, value]) => prevFilters[key as keyof VehicleFilters] !== value
        );

      return hasChanged ? currentFilters : prevFilters;
    });
  }, [searchParams]);

  const updateFilters = (newFilters: VehicleFilters) => {
    const cleanFilters = Object.fromEntries(
      Object.entries(newFilters).filter(([, value]) => value != null && value !== '')
    );
    setFilters(cleanFilters);

    setSearchParams(
      (prevParams) => {
        const newParams = new URLSearchParams(prevParams);
        Object.keys(filters).forEach((key) => newParams.delete(key));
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

export default useVehicleFilters;
