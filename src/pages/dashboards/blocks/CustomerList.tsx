import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FormattedMessage, useIntl } from 'react-intl';
import CustomersCardsView from '@/components/blocks/customer-view/CustomersCardsView';
import { toAbsoluteUrl } from '@/utils';
import DebouncedSearchInput from '@/components/DebouncedInputField';
import { KeenIcon } from '@/components';

type CustomerListProps = {
  fetchCustomerStats?: () => void;
};

function CustomerList({ fetchCustomerStats }: CustomerListProps) {
  const [refreshKey, setRefreshKey] = useState(0);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const intl = useIntl();

  // Function to refresh views when a customer is deleted
  const refreshViews = () => {
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <div className="grid card p-5">
      {/* Header with Add Customer Button */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-bold text-xl text-gray-800">
            <FormattedMessage id="CUSTOMER.LIST.TITLE" />
          </h3>
        </div>
        <div className="flex gap-2 items-center">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <KeenIcon style="duotone" icon="magnifier" />
            </div>
            <DebouncedSearchInput
              type="search"
              className="w-64 pl-10 pr-4 py-2 text-sm border rounded-lg focus:outline-none focus:ring-1 focus:ring-info focus:border-info input"
              placeholder={intl.formatMessage({ id: 'CUSTOMER.ACTIONS.SEARCH.PLACEHOLDER' })}
              onDebounce={setSearchQuery}
            />
          </div>
          <Link to="/customers/add-customer">
            <button className="btn btn-info px-4">
              <img src={toAbsoluteUrl('/media/icons/add-user.svg')} />
              <FormattedMessage id="CUSTOMER.LIST.ADD_NEW" defaultMessage="Add Customer" />
            </button>
          </Link>
        </div>
      </div>

      {/* Customer Cards View Only */}
      <div className="gap-cols responsive-card">
        <div className="card-body p-0">
          <CustomersCardsView
            key={`cards-${refreshKey}`}
            searchQuery={searchQuery}
            refetchStats={fetchCustomerStats}
            onCustomerDeleted={refreshViews}
          />
        </div>
      </div>
    </div>
  );
}

export { CustomerList };
