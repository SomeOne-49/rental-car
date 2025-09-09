// src/api/vehicleLists.ts
import axios from 'axios';

interface FilterOption {
  name: string;
  value: string;
}

interface BrandOption extends FilterOption {
  children?: FilterOption[];
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  result: T[];
}

/**
 * Get vehicle brands with their models
 */
export const getVehicleBrands = async (): Promise<BrandOption[]> => {
  try {
    const response = await axios.get<ApiResponse<BrandOption>>(
      '/api/vehicles/lists/vehicle_car_brands'
    );
    return response.data.result || [];
  } catch (error) {
    console.error('Error fetching vehicle brands:', error);
    return [];
  }
};

/**
 * Get fuel types
 */
export const getVehicleFuelTypes = async (): Promise<FilterOption[]> => {
  try {
    const response = await axios.get<ApiResponse<FilterOption>>(
      '/api/vehicles/lists/vehicle_fuel_types'
    );
    return response.data.result || [];
  } catch (error) {
    console.error('Error fetching fuel types:', error);
    return [];
  }
};

/**
 * Get transmission types
 */
export const getVehicleTransmissionTypes = async (): Promise<FilterOption[]> => {
  try {
    const response = await axios.get<ApiResponse<FilterOption>>(
      '/api/vehicles/lists/vehicle_transmission_types'
    );
    return response.data.result || [];
  } catch (error) {
    console.error('Error fetching transmission types:', error);
    return [];
  }
};

/**
 * Get vehicle types
 */
export const getVehicleTypes = async (): Promise<FilterOption[]> => {
  try {
    const response = await axios.get<ApiResponse<FilterOption>>(
      '/api/vehicles/lists/vehicle_types'
    );
    return response.data.result || [];
  } catch (error) {
    console.error('Error fetching vehicle types:', error);
    return [];
  }
};
