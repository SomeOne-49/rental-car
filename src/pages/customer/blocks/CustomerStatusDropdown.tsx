import { CustomerDetails } from '@/api/customers';
import { StatusDropdown } from '@/components/blocks/StatusDropdown';
import { STATUS_OPTIONS } from '../constants';
import { useUpdateCustomerStatus } from '@/api/hooks';

export const CustomerStatusDropdown = ({
  customer,
  refetchCustomers,
  refetchStats
}: {
  customer: CustomerDetails;
  refetchCustomers: () => void;
  refetchStats?: () => void;
}) => {
  const updateStatusMutation = useUpdateCustomerStatus();
  
  return (
    <StatusDropdown
      selected={customer.status!.toString()}
      setSelected={async (value) => {
        try {
          await updateStatusMutation.mutateAsync({ 
            id: customer.id, 
            status: value === 'true' 
          });
          refetchCustomers();
          refetchStats?.();
        } catch (error) {
          console.error('Failed to update customer status:', error);
        }
      }}
      options={STATUS_OPTIONS}
    />
  );
};
