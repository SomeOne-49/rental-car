import { axios } from '@/api/axios.ts';
import { Paginated } from '@/api/common.ts';
import { PaginatedResponseModel, ResponseModel, ResponseModelOrNull } from '@/api/response.ts';
import { TDataGridRequestParams } from '@/components';
import React from 'react';

export interface ViolationModel {
  id: string;
  type: string;
  typeTitle: string;
  reservationId: string;
  description: string;
  customerId: string;
  supplier: string;
  startDate: string;
  endDate: string;
  status: string;
  amount: number | undefined;
  vehicleId: string;
  vehiclePlate: string;
  vehicleImage: string;
  vehicleBrand: string;
  vehicleModel: string;
  userId: string;
}

export interface ViolationUpdateModel {
  id: string;
  type: string;
  description: string;
  supplier: string;
  startDate: string;
  endDate: string;
  status: string;
  amount: number | undefined;
  vehicleId: string;
  vehiclePlate: string;
  vehicleImage: string;
  vehicleBrand: string;
  vehicleModel: string;
  userId: string;
}

export interface IViolationTableData {
  id: string;
  type: string;
  typeTitle: string;
  supplier: string;
  startDate: Date;
  endDate: Date;
  status: string;
  amount: number;
  vehicleId: string;
  vehiclePlate: string;
  vehicleImage: string;
  vehicleName: string;
  vehicleBrand: string;
  userId: string;
}

export interface IViolationStats {
  total: number;
  paid: number;
  unpaid: number;
  totalAmount: number;
  paidAmount: number;
  unpaidAmount: number;
}

export interface IViolationCardProps {
  classNames?: {
    root?: string;
    icon?: string;
    label?: string;
    value?: string;
  };
  icon: React.ReactNode;
  label: string;
  value: string | number;
}

export const getViolationStats = async (
  params: {
    dateFilter?: 'TODAY' | 'THIS_WEEK' | 'THIS_MONTH' | 'THIS_YEAR';
    customerId?: string;
    reservationId?: string;
  } = {}
): Promise<IViolationStats> => {
  const stats = await axios.get<ResponseModel<IViolationStats>>('/api/violations/stats', {
    params
  });
  return stats.data.result;
};

export const getViolation = async (
  params: TDataGridRequestParams,
  context: 'vehicle' | 'reservation' = 'vehicle'
): Promise<Paginated<IViolationTableData>> => {
  const filters =
    params.filters?.reduce(
      (acc, filter) => {
        acc[filter.id] = filter.value;
        return acc;
      },
      {} as Record<string, unknown>
    ) ?? {};

  let endpoint = '/api/violations/index';

  if (context === 'reservation' && filters['reservationId']) {
    endpoint = `/api/violations/get-by-reservation-id/${filters['reservationId']}`;
  } else if (context === 'vehicle' && filters['vehicleId']) {
    endpoint = `/api/violations/get-by-vehicle-id/${filters['vehicleId']}`;
  }

  const violations = await axios.get<PaginatedResponseModel<ViolationModel>>(endpoint, {
    params: {
      page: params.pageIndex,
      size: params.pageSize,
      search: filters['__any'] && filters['__any'].toString(),
      ...(params.sorting?.[0] && {
        sort: `${params.sorting[0].id},${params.sorting[0].desc ? 'desc' : 'asc'}`
      })
    }
  });

  return {
    data: violations.data.result.content.map((violation) => ({
      id: violation.id,
      type: violation.type,
      typeTitle: violation.typeTitle,
      supplier: violation.supplier,
      amount: violation.amount!,
      status: violation.status,
      vehicleId: violation.vehicleId,
      vehiclePlate: violation.vehiclePlate,
      vehicleImage: violation.vehicleImage,
      vehicleName: violation.vehicleBrand + ' ' + violation.vehicleModel,
      startDate: new Date(violation.startDate!),
      endDate: new Date(violation.endDate!),
      userId: violation.userId,
      vehicleBrand: violation.vehicleBrand
    })),
    totalCount: violations.data.result.totalElements
  };
};

export const updateViolationStatus = async (id: string, status: string): Promise<void> => {
  await axios.patch(`/api/violations/update-status/${id}`, undefined, { params: { status } });
};

export const getViolationById = async (id: string) => {
  return await axios.get<ResponseModel<ViolationModel>>(`/api/violations/show/${id}`);
};

export const createViolation = async (
  data: FormData
): Promise<ResponseModelOrNull<ViolationModel>> => {
  // Fix startDate and endDate
  if (data.get('startDate')) {
    data.set('startDate', new Date(data.get('startDate') as string).toISOString());
  }
  if (data.get('endDate')) {
    data.set('endDate', new Date(data.get('endDate') as string).toISOString());
  }
  const response = await axios.post<ResponseModelOrNull<ViolationModel>>(
    '/api/violations/create',
    data
  );
  return response.data;
};

export const updateViolation = async (
  id: string,
  data: FormData
): Promise<ResponseModelOrNull<ViolationModel>> => {
  data.append('id', id);
  // Fix startDate and endDate
  if (data.get('startDate')) {
    data.set('startDate', new Date(data.get('startDate') as string).toISOString());
  }
  if (data.get('endDate')) {
    data.set('endDate', new Date(data.get('endDate') as string).toISOString());
  }
  const response = await axios.put<ResponseModelOrNull<ViolationModel>>(
    '/api/violations/update',
    data
  );
  return response.data;
};

export const deleteViolation = async (id: string): Promise<ResponseModelOrNull<ViolationModel>> => {
  const res = await axios.get<ResponseModelOrNull<ViolationModel>>(`/api/violations/delete/${id}`);

  return res.data;
};
