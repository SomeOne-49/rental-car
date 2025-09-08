import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FormattedMessage, useIntl } from 'react-intl';
import CustomersCardsView from '@/components/blocks/customer-view/CustomersCardsView';
import CustomersGridView from '@/pages/customer/components/CustomersGridView';
import { toAbsoluteUrl } from '@/utils';
import DebouncedSearchInput from '@/components/DebouncedInputField';
import { KeenIcon } from '@/components';
import clsx from 'clsx';

type ViewMode = 'grid' | 'card';
const COLUMN_COUNT = 3;

type CustomerListProps = {
  fetchCustomerStats?: () => void;
};

function CustomerList({ fetchCustomerStats }: CustomerListProps) {
  const [refreshKey, setRefreshKey] = useState(0);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const intl = useIntl();

  // Function to refresh views when a customer is deleted or updated
  const refreshViews = () => {
    setRefreshKey((prev) => prev + 1);
    if (fetchCustomerStats) {
      fetchCustomerStats();
    }
  };

  return (
    <div className="grid card p-5">
      {/* Header with Add Customer Button */}
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="font-bold text-xl text-gray-800">
            <FormattedMessage id="CUSTOMER.LIST.TITLE" />
          </h3>
        </div>

        <div className="flex gap-2 items-center">
          {/* View Mode Toggle Buttons */}
          <div className="flex items-center gap-2">
            <button
              className={clsx(
                'p-3 transition-colors border rounded-lg flex items-center justify-center',
                viewMode === 'card' ? 'text-info border-info bg-info/10' : 'hover:bg-gray-50'
              )}
              onClick={() => setViewMode('card')}
              title="Card View"
            >
              <KeenIcon
                style="duotone"
                icon="category"
                className={clsx(viewMode === 'card' ? 'text-info' : 'text-gray-400')}
              />
            </button>
            <button
              className={clsx(
                'p-3 transition-colors border rounded-lg flex items-center justify-center',
                viewMode === 'grid' ? 'text-info border-info bg-info/10' : 'hover:bg-gray-50'
              )}
              onClick={() => setViewMode('grid')}
              title="Grid View"
            >
              <KeenIcon
                style="duotone"
                icon="row-horizontal"
                className={clsx(viewMode === 'grid' ? 'text-info' : 'text-gray-400')}
              />
            </button>
          </div>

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

      {/* Customer View Container */}
      <div className="gap-cols responsive-card">
        <div className="card-body p-0">
          {viewMode === 'card' ? (
            <CustomersCardsView
              key={`cards-${refreshKey}`}
              searchQuery={searchQuery}
              columnCount={COLUMN_COUNT}
              refetchStats={fetchCustomerStats}
              onCustomerDeleted={refreshViews}
            />
          ) : (
            <CustomersGridView
              key={`grid-${refreshKey}`}
              searchQuery={searchQuery}
              refetchStats={refreshViews}
              onCustomerDeleted={refreshViews}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export { CustomerList };
