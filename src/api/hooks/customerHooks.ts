import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getCustomers,
  getCustomersStats,
  deleteCustomer,
  updateCustomerStatus,
  CustomerDetails,
  CustomerStats
} from '../customers';
import { TDataGridRequestParams } from '@/components';
import { OffsetBounds, Paginated } from '../common';

// Query keys
export const customerKeys = {
  all: ['customers'] as const,
  lists: () => [...customerKeys.all, 'list'] as const,
  list: (params?: TDataGridRequestParams | OffsetBounds) =>
    [...customerKeys.lists(), params] as const,
  stats: () => [...customerKeys.all, 'stats'] as const,
  count: (searchQuery?: string) => [...customerKeys.all, 'count', searchQuery] as const
};

// Hook for getting paginated customers
export const useGetCustomers = (params: TDataGridRequestParams | OffsetBounds) => {
  return useQuery({
    queryKey: customerKeys.list(params),
    queryFn: () => getCustomers(params),
    staleTime: 30000, // 30 seconds
    gcTime: 5 * 60 * 1000 // 5 minutes
  });
};

// Hook for getting customer stats
export const useGetCustomerStats = () => {
  return useQuery({
    queryKey: customerKeys.stats(),
    queryFn: () => getCustomersStats(),
    staleTime: 60000, // 1 minute
    gcTime: 5 * 60 * 1000 // 5 minutes
  });
};

// Hook for getting customer count
export const useGetCustomerCount = (searchQuery: string = '') => {
  return useQuery({
    queryKey: customerKeys.count(searchQuery),
    queryFn: () =>
      getCustomers({
        pageIndex: 0,
        pageSize: 1,
        filters: searchQuery.trim() ? [{ id: '__any', value: searchQuery.trim() }] : []
      }),
    staleTime: 30000, // 30 seconds
    gcTime: 5 * 60 * 1000, // 5 minutes
    select: (data: Paginated<CustomerDetails>) => data.totalCount
  });
};

// Hook for deleting a customer
export const useDeleteCustomer = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteCustomer,
    onSuccess: () => {
      // Invalidate all customer-related queries
      queryClient.invalidateQueries({ queryKey: customerKeys.all });
    }
  });
};

// Hook for updating customer status
export const useUpdateCustomerStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: boolean }) =>
      updateCustomerStatus(id, status),
    onSuccess: () => {
      // Invalidate all customer-related queries
      queryClient.invalidateQueries({ queryKey: customerKeys.all });
    }
  });
};
