import { TDataGridRequestParams } from '@/components';
import { axios } from './axios';
import { OffsetBounds, Paginated } from './common';
import { PaginatedResponseModel, ResponseModel, ResponseModelOrNull } from './response';

export type PickUpLocationType = 'IN_OFFICE' | 'IN_ANOTHER_ADDRESS';

type ReservationStatus = 'UNCONFIRMED' | 'CONFIRMED' | 'INPROGRESS' | 'CANCELED' | 'COMPLETED';
export const reservationStatusKey = (status: ReservationStatus): string => {
  switch (status) {
    case 'UNCONFIRMED':
      return 'RESERVATIONS.RESERVATION_STATUS.UNCONFIRMED';
    case 'CONFIRMED':
      return 'RESERVATIONS.RESERVATION_STATUS.CONFIRMED';
    case 'INPROGRESS':
      return 'RESERVATIONS.RESERVATION_STATUS.INPROGRESS';
    case 'CANCELED':
      return 'RESERVATIONS.RESERVATION_STATUS.CANCELED';
    case 'COMPLETED':
      return 'RESERVATIONS.RESERVATION_STATUS.COMPLETED';
    default:
      return '';
  }
};

export type ReservationTypeOfRent = 'DAILY' | 'MONTHLY' | 'YEARLY';
export const reservationTypeOfRentKey = (type: ReservationTypeOfRent): string => {
  switch (type) {
    case 'DAILY':
      return 'RESERVATIONS.TYPE_OF_RENT.DAILY';
    case 'MONTHLY':
      return 'RESERVATIONS.TYPE_OF_RENT.MONTHLY';
    case 'YEARLY':
      return 'RESERVATIONS.TYPE_OF_RENT.YEARLY';
    default:
      return '';
  }
};

export interface ReservationDetails {
  id: string;
  status: ReservationStatus;
  typeOfRent: ReservationTypeOfRent;
  pickUpDate: string;
  pickUpTime: string; // Assuming LocalTime is a string in ISO format
  pickUpUserId: string;
  dropOffDate: string;
  dropOffTime: string; // Assuming LocalTime is a string in ISO format
  dropOffUserId: string;
  pickUpFullAddress?: string | null;
  dropOffFullAddress?: string | null;
  customerId: string;
  customerFullName?: string | null;
  virtualInsurance?: string | null;
  vehicleId: string;
  vehiclePlate: string | null;
  vehicleBrand: string | null;
  vehicleModel: string | null;
  deviceIdent?: string;
  dailyRate: number;
  numberOfDays: number;
  discount?: number | null;
  totalAmount: number;
  mileageAtPickup?: number | null;
  fuelStatusAtPickup?: number | null; // Assuming fuel status is an integer percentage
  imageAtPickup?: string | null;
  videoAtPickup?: string | null;
  imageAtPickupFile?: string | null; // Assuming this is a file path or URL
  videoAtPickupFile?: string | null; // Assuming this is a file path or URL
  passportValidity?: boolean | null;
  licenceValidity?: boolean | null;
  fillInContractDetails?: boolean | null;
  receivingRentalAmount?: boolean | null;
  recipientsID?: boolean | null;
  deliveryOfContractToClient?: boolean | null;
  availabilityOfADriver?: boolean | null;
  imageAtDropOff?: string | null;
  videoAtDropOff?: string | null;
  fuelPrice?: number | null;
  dailyAllowedMileage?: number | null;
  additionalMileageRate: number;
  mileageAtDropOff?: number | null;
  totalAllowedMileage?: number | null; // Assuming this is the total allowed mileage for the reservation
  hgsFees?: number | null;
  reservationItems: ReservationItem[];
  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string
  additionalMileageAtDropOff?: number | null;
  additionalMileagePrice?: number | null;
  fuelStatusAtDropOff?: number | null; // Assuming fuel status is an integer percentage
}
export interface ReservationRequest {
  id: string;
  status: ReservationStatus;
  typeOfRent: ReservationTypeOfRent;
  pickUpDate: string;
  pickUpTime: string; // Assuming LocalTime is a string in ISO format
  pickUpUserId: string;
  pickUpFullAddress?: string | null; // Assuming this is a full address string
  dropOffDate: string;
  dropOffTime: string; // Assuming LocalTime is a string in ISO format
  dropOffUserId: string;
  dropOffFullAddress?: string | null;
  customerId: string;
  customerFullName?: string | null;
  virtualInsurance?: string | null;
  vehicleId: string;
  dailyRate: number;
  numberOfDays: number;
  discount?: number | null;
  totalAmount: number;
  vehiclePlate?: string | null;
  mileageAtPickup?: number | null;
  fuelStatusAtPickup?: number | null; // Assuming fuel status is an integer percentage
  imageAtPickup?: string | null;
  videoAtPickup?: string | null;
  passportValidity?: boolean | null;
  licenceValidity?: boolean | null;
  fuelStatusAtDropOff: number | null; // Assuming fuel status is an integer percentage
  fillInContractDetails?: boolean | null;
  receivingRentalAmount?: boolean | null;
  recipientsID?: boolean | null;
  deliveryOfContractToClient?: boolean | null;
  availabilityOfADriver?: boolean | null;
  imageAtDropOffFile?: string | null; // Assuming this is a file path or URL
  videoAtDropOffFile?: string | null; // Assuming this is a file path or URL
  fuelPrice?: number | null;
  mileageAtDropOff?: number | null;
  hgsFees?: number | null;
  reservationItems: ReservationRequestItem[];
  additionalMileageRate: number;
  dailyAllowedMileage?: number | null;
  totalAllowedMileage?: number | null; // Assuming this is the total allowed mileage for the reservation
  additionalMileageAtDropOff?: number | null;
  additionalMileagePrice?: number | null;
}

export interface ReservationItem {
  id: string;
  additionalServiceType: 'service' | 'insurance' | 'vehicle_rental';
  reservationId: string;
  itemType: string; // e.g., 'vehicle_rental', 'CHILD_SEAT'
  itemId?: string | null; // Optional, can be null if not applicable
  name: string;
  price: number;
  quantity: number;
  discount?: number | null;
  total: number;
  additionalServiceId?: string | null;
  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string
  additionalService: {
    isDailyPrice: boolean;
  };
}

export interface ReservationRequestItem {
  itemId: string;
  additionalServiceId: string;
  quantity: number;
  price: number;
  isDailyPrice?: boolean;
  type?: string;
}

export interface AdditionalService {
  id: string;
  type: string;
  nameEn: string;
  nameAr: string;
  nameTr: string;
  descriptionEn: string;
  descriptionAr: string;
  descriptionTr: string;
  imageFile: string | null;
  image: string | null;
  unit: string;
  status: boolean;
  maxQuantity: number;
  specialPrice: number;
  defaultPrice: number;
  userId: string | null;
  createdAt: string;
  updatedAt: string;
  isDailyPrice: boolean;
}

export interface ReservationStats {
  total: number;
  unconfirmed: number;
  confirmed: number;
  inprogress: number;
  canceled: number;
  completed: number;
  totalAmount: number;
  unconfirmedAmount: number;
  confirmedAmount: number;
  inprogressAmount: number;
  canceledAmount: number;
  completedAmount: number;
}

export interface CreateAdditionalServiceRequest {
  type: string;
  nameEn: string;
  nameAr: string;
  nameTr: string;
  descriptionEn: string;
  descriptionAr: string;
  descriptionTr: string;
  unit: string;
  defaultPrice: number;
  specialPrice?: number;
  maxQuantity: number;
  status?: boolean;
  imageFile?: File;
  isDailyPrice: boolean;
}

export interface UpdateAdditionalServiceRequest extends CreateAdditionalServiceRequest {
  id: string;
}

export interface RentalPolicyPricing {
  id: string;
  startDate: string;
  endDate: string;
  periodName: string;
  description: string;
  dailyMinimumPrice: number;
  dailyMaximumPrice: number;
  dailyKilometers: number;
  dailyExtraKilometersPrice: number;
  monthlyMinimumPrice: number;
  monthlyMaximumPrice: number;
  monthlyKilometers: number;
  monthlyExtraKilometersPrice: number;
  yearlyMinimumPrice: number;
  yearlyMaximumPrice: number;
  yearlyKilometers: number;
  yearlyExtraKilometersPrice: number;
  status: boolean;
  userId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface RentalPolicy {
  id: string;
  name: string;
  description: string;
  minimumRentalPeriod: number;
  dailyMinimumPrice: number;
  dailyMaximumPrice: number;
  dailyKilometers: number;
  dailyExtraKilometersPrice: number;
  monthlyMinimumPrice: number;
  monthlyMaximumPrice: number;
  monthlyKilometers: number;
  monthlyExtraKilometersPrice: number;
  yearlyMinimumPrice: number;
  yearlyMaximumPrice: number;
  yearlyKilometers: number;
  yearlyExtraKilometersPrice: number;
  status: boolean;
  userId?: string;
  pricings: RentalPolicyPricing[];
  createdAt?: string;
  updatedAt?: string;
}

export interface MetricOverTime {
  date: string;
  count: number;
}

export interface ReservationMetricsData {
  total: number;
  totalRevenue: number;
  averageRevenue: number;
  metricsOverTime: MetricOverTime[];
}

export interface ReservationMetricsParams {
  dateFilter?: 'TODAY' | 'THIS_WEEK' | 'THIS_MONTH' | 'THIS_YEAR';
}

export const getReservationMetrics = async (
  params: ReservationMetricsParams = {}
): Promise<ReservationMetricsData> => {
  const response = await axios.get<ResponseModel<ReservationMetricsData>>(
    '/api/reservations/metrics',
    { params }
  );
  return response.data.result;
};

export const getRentalPolicies = async (
  params: TDataGridRequestParams
): Promise<Paginated<RentalPolicy>> => {
  const requestParams = {
    page: params.pageIndex || 0,
    size: params.pageSize || 10,
    offset: 0,
    search: params.filters?.[0] && params.filters[0].value,
    ...(params.sorting?.[0] && {
      sort: `${params.sorting[0].id},${params.sorting[0].desc ? 'desc' : 'asc'}`
    })
  };

  const response = await axios.get<{
    success: boolean;
    message: string;
    result: {
      content: RentalPolicy[];
      pageable: any;
      totalElements: number;
      totalPages: number;
      last: boolean;
      first: boolean;
      numberOfElements: number;
      size: number;
      number: number;
      empty: boolean;
    };
  }>('/api/vehicles/rental-policies/index', {
    params: requestParams
  });

  return {
    data: response.data.result.content,
    totalCount: response.data.result.totalElements
  };
};

export const getRentalPolicyById = async (id: string): Promise<RentalPolicy | null> => {
  const response = await axios.get<ResponseModel<RentalPolicy | null>>(
    `/api/vehicles/rental-policies/show/${id}`
  );

  return response.data.result;
};

export interface CreateRentalPolicyRequest {
  name: string;
  description: string;
  minimumRentalPeriod: number;
  dailyMinimumPrice: number;
  dailyMaximumPrice: number;
  dailyKilometers: number;
  dailyExtraKilometersPrice: number;
  monthlyMinimumPrice: number;
  monthlyMaximumPrice: number;
  monthlyKilometers: number;
  monthlyExtraKilometersPrice: number;
  yearlyMinimumPrice: number;
  yearlyMaximumPrice: number;
  yearlyKilometers: number;
  yearlyExtraKilometersPrice: number;
  status: boolean;
  pricings: {
    startDate: string;
    endDate: string;
    periodName: string;
    description: string;
    dailyMinimumPrice: number;
    dailyMaximumPrice: number;
    dailyKilometers: number;
    dailyExtraKilometersPrice: number;
    monthlyMinimumPrice: number;
    monthlyMaximumPrice: number;
    monthlyKilometers: number;
    monthlyExtraKilometersPrice: number;
    yearlyMinimumPrice: number;
    yearlyMaximumPrice: number;
    yearlyKilometers: number;
    yearlyExtraKilometersPrice: number;
    status: boolean;
  }[];
}

export interface UpdateRentalPolicyRequest extends CreateRentalPolicyRequest {
  id: string;
}

export const createRentalPolicy = async (
  policyData: CreateRentalPolicyRequest
): Promise<ResponseModel<RentalPolicy>> => {
  const response = await axios.post<ResponseModel<RentalPolicy>>(
    '/api/vehicles/rental-policies/create',
    policyData
  );

  return response.data;
};

export const updateRentalPolicy = async (
  policyData: UpdateRentalPolicyRequest
): Promise<ResponseModel<RentalPolicy>> => {
  const response = await axios.put<ResponseModel<RentalPolicy>>(
    '/api/vehicles/rental-policies/update',
    policyData
  );

  return response.data;
};

export const deleteRentalPolicy = async (id: string): Promise<ResponseModel<RentalPolicy>> => {
  const res = await axios.delete<ResponseModel<RentalPolicy>>(
    `api/vehicles/rental-policies/delete/${id}`
  );

  return res.data;
};

export const getReservationsBy = async (
  params: TDataGridRequestParams | OffsetBounds,
  customerId?: string,
  vehicleId?: string
): Promise<Paginated<ReservationDetails>> => {
  const requestParams =
    'start' in params
      ? {
          offset: params.start,
          size: params.end - params.start + 1,
          search: params.search
        }
      : {
          page: params.pageIndex,
          size: params.pageSize,
          ...(() => {
            const filtersMap = Object.fromEntries(
              params.filters?.map((f) => [f.id, f.value]) ?? []
            );

            const allowed = [
              'status',
              'pickUpDateFrom',
              'pickUpDateTo',
              'dropOffDateFrom',
              'dropOffDateTo',
              'dateFilter'
            ];

            return {
              ...(filtersMap['__any'] ? { search: String(filtersMap['__any']) } : {}),
              ...Object.fromEntries(
                allowed
                  .filter((key) => filtersMap[key] !== undefined)
                  .map((key) => [key, filtersMap[key]])
              )
            };
          })(),
          ...(params.sorting?.[0] && {
            sort: `${params.sorting[0].id},${params.sorting[0].desc ? 'desc' : 'asc'}`
          })
        };

  const url = customerId
    ? `/api/reservations/get-by-customer-id/${customerId}`
    : vehicleId
      ? `/api/reservations/get-by-vehicle-id/${vehicleId}`
      : '/api/reservations/index';

  const reservationsRes = await axios.get<PaginatedResponseModel<ReservationDetails>>(url, {
    params: requestParams
  });

  return {
    data: reservationsRes.data.result.content,
    totalCount: reservationsRes.data.result.totalElements
  };
};

export const getReservationDetails = async (id: string): Promise<ReservationDetails> => {
  const res = await axios.get<ResponseModel<ReservationDetails>>(`/api/reservations/show/${id}`);
  return res.data.result;
};

export const getReservationsByVehicle = async (
  params: TDataGridRequestParams | OffsetBounds,
  vehicleId: string
): Promise<Paginated<ReservationDetails>> => {
  return getReservationsBy(params, '', vehicleId);
};
export const getReservationsByCustomer = async (
  params: TDataGridRequestParams | OffsetBounds,
  customerId: string
): Promise<Paginated<ReservationDetails>> => {
  return getReservationsBy(params, customerId);
};
export const getReservations = async (
  params: TDataGridRequestParams | OffsetBounds
): Promise<Paginated<ReservationDetails>> => {
  return getReservationsBy(params);
};

export const getReservationsStats = async (
  params: {
    dateFilter?: 'TODAY' | 'THIS_WEEK' | 'THIS_MONTH' | 'THIS_YEAR';
    customerId?: string;
    reservationId?: string;
  } = {}
): Promise<ReservationStats> => {
  const stats = await axios.get<ResponseModel<ReservationStats>>('/api/reservations/stats', {
    params
  });
  return stats.data.result;
};

export const getAdditionalServices = async (params?: {
  type: 'service' | 'insurance';
  page?: number;
  offset?: number;
  size?: number;
  search?: string;
  sort?: string;
}): Promise<Paginated<AdditionalService>> => {
  const requestParams = {
    type: params?.type,
    page: params?.page || 0,
    offset: params?.offset || 0,
    size: params?.size || 50,
    search: params?.search || '',
    sort: params?.sort || 'updatedAt,asc'
  };

  const response = await axios.get<PaginatedResponseModel<AdditionalService>>(
    '/api/reservations/additional-services/index',
    {
      params: requestParams
    }
  );

  return {
    data: response.data.result.content,
    totalCount: response.data.result.totalElements
  };
};

export const createAdditionalService = async (
  serviceData: CreateAdditionalServiceRequest
): Promise<ResponseModel<AdditionalService>> => {
  const formData = new FormData();

  // Add all service fields to form data
  Object.entries(serviceData).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      if (key === 'imageFile' && value instanceof File) {
        formData.append('imageFile', value);
      } else {
        formData.append(key, value.toString());
      }
    }
  });

  const response = await axios.post<ResponseModel<AdditionalService>>(
    '/api/reservations/additional-services/create',
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    }
  );

  return response.data;
};

export const updateAdditionalService = async (
  serviceData: UpdateAdditionalServiceRequest
): Promise<ResponseModel<AdditionalService>> => {
  const formData = new FormData();

  // Add all service fields to form data
  Object.entries(serviceData).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      if (key === 'imageFile' && value instanceof File) {
        formData.append('imageFile', value);
      } else {
        formData.append(key, value.toString());
      }
    }
  });

  const response = await axios.put<ResponseModel<AdditionalService>>(
    `/api/reservations/additional-services/update`,
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    }
  );

  return response.data;
};

export const deleteAdditionalService = async (id: string): Promise<ResponseModel<never>> => {
  const response = await axios.get<ResponseModel<never>>(
    `/api/reservations/additional-services/delete/${id}`
  );

  return response.data;
};

export const getAdditionalServiceById = async (id: string): Promise<AdditionalService> => {
  const response = await axios.get<ResponseModel<AdditionalService>>(
    `/api/reservations/additional-services/show/${id}`
  );

  return response.data.result;
};

export const deleteReservation = async (
  id: string
): Promise<PaginatedResponseModel<ReservationDetails>> => {
  const res = await axios.get<PaginatedResponseModel<ReservationDetails>>(
    `/api/reservations/delete/${id}`
  );

  return res.data;
};

export const exportReservationReport = async (params: TDataGridRequestParams): Promise<Blob> => {
  const filters =
    params.filters?.reduce(
      (acc, filter) => {
        acc[filter.id] = filter.value;
        return acc;
      },
      {} as Record<string, unknown>
    ) ?? {};

  const requestParams = {
    page: params.pageIndex,
    size: params.pageSize,
    search: filters['__any'] && filters['__any'].toString(),
    ...(params.sorting?.[0] && {
      sort: `${params.sorting[0].id},${params.sorting[0].desc ? 'desc' : 'asc'}`
    })
  };

  const response = await axios.get<Blob>('/api/reservations/export', {
    responseType: 'blob',
    params: requestParams
  });

  return response.data;
};
export const createReservation = async (
  reservation: ReservationRequest
): Promise<ResponseModelOrNull<ReservationDetails>> => {
  const jsonData = JSON.stringify(reservation, (_, value) =>
    value === undefined ? undefined : value
  );

  const response = await axios.post<ResponseModelOrNull<ReservationDetails>>(
    '/api/reservations/create',
    jsonData,
    {}
  );
  return response.data;
};

export const updateReservation = async (
  reservation: ReservationRequest
): Promise<ResponseModelOrNull<ReservationDetails>> => {
  const jsonData = JSON.stringify(reservation, (_, value) =>
    value === undefined ? undefined : value
  );

  const response = await axios.put<ResponseModelOrNull<ReservationDetails>>(
    '/api/reservations/update',
    jsonData,
    {}
  );
  return response.data;
};

export interface ExtendReservationRequest {
  id: string;
  dropOffDate: string;
  dropOffTime: string;
}

export const extendReservation = async (
  request: ExtendReservationRequest
): Promise<ResponseModelOrNull<ReservationDetails>> => {
  const response = await axios.put<ResponseModelOrNull<ReservationDetails>>(
    '/api/reservations/update-dropoff-date',
    request
  );
  return response.data;
};

export interface PickupReservationRequest {
  mileageAtPickup: string;
  fuelStatusAtPickup: string;
  pickUpDate: string;
  pickUpTime: string;
  imageAtPickUpFile?: File;
  videoAtPickUpFile?: File;
  passportValidity: boolean;
  licenceValidity: boolean;
  fillInContractDetails: boolean;
  receivingRentalAmount: boolean;
  deliveryOfContractToClient: boolean;
  availabilityOfADriver: boolean;
  reservationItems?: ReservationRequestItem[];
}

export interface DropoffReservationRequest {
  dropOffDate: string;
  dropOffTime: string;
  imageAtDropOffFile?: File;
  videoAtDropOffFile?: File;
  mileageAtDropOff: string;
  additionalMileageAtDropOff: string;
  additionalMileagePrice: string;
  fuelStatusAtDropOff: string;
  fuelPrice: string;
  hgsFees: string;
  [key: string]: any; // Allows for reservationItems[0].name, reservationItems[0].type, etc.
}

export const pickupReservation = async (
  reservationId: string,
  pickupData: PickupReservationRequest
): Promise<ResponseModelOrNull<ReservationDetails>> => {
  const formData = new FormData();

  // Add text fields
  Object.entries(pickupData).forEach(([key, value]) => {
    if (key === 'imageAtPickUpFile' || key === 'videoAtPickUpFile') {
      if (value && value instanceof File) {
        formData.append(key, value);
      }
    } else if (key === 'reservationItems') {
      if (value && Array.isArray(value)) {
        value.forEach((item: ReservationRequestItem, index: number) => {
          formData.append(`reservationItems[${index}].itemId`, item.itemId);
          formData.append(
            `reservationItems[${index}].additionalServiceId`,
            item.additionalServiceId
          );
          formData.append(`reservationItems[${index}].quantity`, item.quantity.toString());
          formData.append(`reservationItems[${index}].price`, item.price.toString());
        });
      }
    } else {
      // Convert boolean values to string for API
      const stringValue = typeof value === 'boolean' ? value.toString() : (value as string);
      formData.append(key, stringValue);
    }
  });

  const response = await axios.patch<ResponseModelOrNull<ReservationDetails>>(
    `/api/reservations/pickup-reservation/${reservationId}`,
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    }
  );
  return response.data;
};

export const dropoffReservation = async (
  reservationId: string,
  dropoffData: DropoffReservationRequest
): Promise<ResponseModelOrNull<ReservationDetails>> => {
  const formData = new FormData();

  // Add text fields
  Object.entries(dropoffData).forEach(([key, value]) => {
    if (key === 'imageAtDropOffFile' || key === 'videoAtDropOffFile') {
      if (value && value instanceof File) {
        formData.append(key, value);
      }
    } else {
      // Convert boolean values to string for API
      const stringValue = typeof value === 'boolean' ? value.toString() : (value as string);
      formData.append(key, stringValue);
    }
  });

  const response = await axios.patch<ResponseModelOrNull<ReservationDetails>>(
    `/api/reservations/dropoff-reservation/${reservationId}`,
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    }
  );
  return response.data;
};
