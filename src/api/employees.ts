import { axios } from './axios';
import { ResponseModel, ResponseModelOrNull } from './response';

export interface EmployeeDto {
  id?: string;
  userId: string;
  name: string;
  email: string;
  phone: string;
  phoneCode: string;
  createdAt?: string;
  updatedAt?: string;
}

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
