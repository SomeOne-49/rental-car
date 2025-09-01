import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import {
  getEmployeeDetails,
  getEmployeesByUserId,
  createEmployee,
  updateEmployee,
  deleteEmployee
} from '../employees';
import { enqueueSnackbar } from 'notistack';

export const useGetEmployeeDetails = (id: string | undefined) => {
  return useQuery({
    queryKey: ['employee', id],
    queryFn: () => getEmployeeDetails(id!),
    enabled: !!id
  });
};

export const useGetEmployeesByUserId = (userId: string | undefined) => {
  return useQuery({
    queryKey: ['employees', 'by-user', userId],
    queryFn: () => getEmployeesByUserId(userId!),
    enabled: !!userId
  });
};

export const useCreateEmployee = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createEmployee,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      queryClient.invalidateQueries({ queryKey: ['employee-stats'] });
      enqueueSnackbar(data.message || 'Employee created successfully', {
        variant: 'success'
      });
    },
    onError: (error: any) => {
      enqueueSnackbar(error.response?.data?.message || 'Failed to create employee', {
        variant: 'error'
      });
    }
  });
};

export const useUpdateEmployee = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: FormData }) => updateEmployee(id, data),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      queryClient.invalidateQueries({ queryKey: ['employee', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['employee-stats'] });
      enqueueSnackbar(data.message || 'Employee updated successfully', {
        variant: 'success'
      });
    },
    onError: (error: any) => {
      enqueueSnackbar(error.response?.data?.message || 'Failed to update employee', {
        variant: 'error'
      });
    }
  });
};

export const useDeleteEmployee = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteEmployee,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      queryClient.invalidateQueries({ queryKey: ['employee-stats'] });
      enqueueSnackbar(data.message || 'Employee deleted successfully', {
        variant: 'success'
      });
    },
    onError: (error: any) => {
      enqueueSnackbar(error.response?.data?.message || 'Failed to delete employee', {
        variant: 'error'
      });
    }
  });
};
