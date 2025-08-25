import { TDataGridRequestParams } from '@/components';
import { axios } from './axios';
import { PaginatedResponseModel, ResponseModel, ResponseModelOrNull } from './response';
import { Paginated } from './common';

export interface EmployeeDto {
  id?: string;
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  phoneCode: string;
  address?: string;
  city?: string;
  country?: string;
  position?: string;
  department?: string;
  hireDate?: string;
  salary?: number;
  status?: boolean;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  emergencyContactPhoneCode?: string;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface EmployeeStats {
  total: number;
  activeCount: number;
  inactiveCount: number;
}

export const getEmployees = async (
  params: TDataGridRequestParams
): Promise<Paginated<EmployeeDto>> => {
  // Note: The provided API schema doesn't include a list endpoint
  // This is a placeholder implementation - adjust to match actual API
  const requestParams = {
    page: params.pageIndex,
    size: params.pageSize,
    search: params.filters?.find((filter) => filter.id === 'search')?.value || '',
    sort: params.sorting?.[0]
      ? `${params.sorting[0].id},${params.sorting[0].desc ? 'desc' : 'asc'}`
      : 'fullName,asc'
  };

  // For now, return empty data since the list endpoint isn't in the provided schema
  // In a real implementation, this would be the actual list endpoint
  return {
    data: [],
    totalCount: 0
  };
};

export const getEmployeesByUserId = async (userId: string): Promise<EmployeeDto[]> => {
  const response = await axios.get<ResponseModel<EmployeeDto[]>>(
    `/api/users/employees/get-by-user-id/${userId}`
  );
  return response.data.result;
};

export const getEmployeeDetails = async (id: string): Promise<EmployeeDto> => {
  const response = await axios.get<ResponseModel<EmployeeDto>>(`/api/users/employees/show/${id}`);
  return response.data.result;
};

export const createEmployee = async (
  employeeData: FormData
): Promise<ResponseModel<EmployeeDto>> => {
  const response = await axios.post<ResponseModel<EmployeeDto>>(
    '/api/users/employees/create',
    employeeData,
    {
      headers: {
        'Content-Type': 'application/json'
      }
    }
  );
  return response.data;
};

export const updateEmployee = async (
  id: string,
  employeeData: FormData
): Promise<ResponseModel<EmployeeDto>> => {
  const formDataWithId = new FormData();

  // Copy all entries from employeeData
  for (const [key, value] of employeeData.entries()) {
    formDataWithId.append(key, value);
  }

  // Add the ID
  formDataWithId.append('id', id);

  const response = await axios.put<ResponseModel<EmployeeDto>>(
    '/api/users/employees/update',
    formDataWithId,
    {
      headers: {
        'Content-Type': 'application/json'
      }
    }
  );
  return response.data;
};

export const deleteEmployee = async (id: string): Promise<ResponseModelOrNull<string>> => {
  const response = await axios.get<ResponseModelOrNull<string>>(
    `/api/users/employees/delete/${id}`
  );
  return response.data;
};
