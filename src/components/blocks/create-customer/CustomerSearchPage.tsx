import React, { useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { useAuthContext } from '@/auth';
import { useAppRouting } from '@/routing/useAppRouting';
import { searchCustomerByIdentity, assignCustomerToUser, CustomerDetails } from '@/api/customers';
import { KeenIcon } from '@/components';
import { enqueueSnackbar } from 'notistack';
import { CircularProgress } from '@mui/material';
import { Link } from 'react-router';

interface CustomerSearchPageProps {
  onSuccess?: (customerId: string, customerName: string) => void;
  navigateAfterAssign?: boolean;
}

const CustomerSearchPage: React.FC<CustomerSearchPageProps> = ({
  onSuccess,
  navigateAfterAssign = true
}) => {
  const intl = useIntl();
  const navigate = useAppRouting();
  const { currentUser } = useAuthContext();

  const [identityNumber, setIdentityNumber] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [isAssigning, setIsAssigning] = useState(false);
  const [searchResults, setSearchResults] = useState<CustomerDetails[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerDetails | null>(null);

  // Search for customer
  const handleSearch = async () => {
    if (!identityNumber.trim()) {
      enqueueSnackbar(intl.formatMessage({ id: 'CUSTOMER.SEARCH.IDENTITY_REQUIRED' }), {
        variant: 'warning'
      });
      return;
    }

    setIsSearching(true);
    setShowResults(false);
    setSelectedCustomer(null);

    try {
      const results = await searchCustomerByIdentity(identityNumber.trim());
      setSearchResults(results.data);
      setShowResults(true);

      if (results.data.length === 0) {
        enqueueSnackbar(intl.formatMessage({ id: 'CUSTOMER.SEARCH.NOT_FOUND' }), {
          variant: 'info'
        });
      }
    } catch (error) {
      console.error('Error searching customer:', error);
      enqueueSnackbar(intl.formatMessage({ id: 'CUSTOMER.SEARCH.ERROR' }), {
        variant: 'error'
      });
      setSearchResults([]);
      setShowResults(true);
    } finally {
      setIsSearching(false);
    }
  };

  // Select customer
  const handleSelectCustomer = (customer: CustomerDetails) => {
    setSelectedCustomer(customer);
  };

  // Assign customer and save selection
  const handleAssignAndSave = async () => {
    if (!selectedCustomer || !currentUser?.id) {
      return;
    }

    setIsAssigning(true);

    try {
      await assignCustomerToUser({
        customerId: selectedCustomer.id,
        userId: currentUser.id
      });

      enqueueSnackbar(intl.formatMessage({ id: 'CUSTOMER.ASSIGN.SUCCESS' }), {
        variant: 'success'
      });

      onSuccess?.(selectedCustomer.id, selectedCustomer.fullName);
      if (navigateAfterAssign) {
        // Navigate to edit customer page
        navigate(`/customers/edit/${selectedCustomer.id}`);
      }
    } catch (error) {
      console.error('Error assigning customer:', error);
      enqueueSnackbar(intl.formatMessage({ id: 'CUSTOMER.ASSIGN.ERROR' }), {
        variant: 'error'
      });
    } finally {
      setIsAssigning(false);
    }
  };

  // Single search result component
  const CustomerSearchResult: React.FC<{ customer: CustomerDetails }> = ({ customer }) => (
    <div
      className={`p-4 border rounded-lg cursor-pointer transition-all duration-200 ${
        selectedCustomer?.id === customer.id
          ? 'border-primary bg-primary/10'
          : 'border-gray-300 hover:border-primary/50 hover:bg-gray-50 dark:hover:bg-slate-700'
      }`}
      onClick={() => handleSelectCustomer(customer)}
    >
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <h4 className="font-semibold text-gray-900">{customer.fullName}</h4>
          <p className="text-sm text-gray-600">
            <FormattedMessage id="CUSTOMER.DETAILS.IDENTITY" />: {customer.idNumber}
          </p>
          <p className="text-sm text-gray-600">
            <FormattedMessage id="CUSTOMER.DETAILS.EMAIL" />: {customer.email}
          </p>
          <p className="text-sm text-gray-600">
            <FormattedMessage id="CUSTOMER.DETAILS.PHONE" />: {customer.firstPhone}
          </p>
        </div>
        <div className="flex items-center">
          {selectedCustomer?.id === customer.id && (
            <KeenIcon icon="check-circle" className="text-primary text-xl" />
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto">
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">
            <FormattedMessage id="CUSTOMER.SEARCH.TITLE" />
          </h3>
          <p className="text-sm text-gray-600">
            <FormattedMessage id="CUSTOMER.SEARCH.DESCRIPTION" />
          </p>
        </div>

        <div className="card-body">
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="form-label mb-2">
                <FormattedMessage id="CUSTOMER.SEARCH.IDENTITY_NUMBER" />
              </label>
              <input
                type="text"
                className="input"
                value={identityNumber}
                onChange={(e) => setIdentityNumber(e.target.value)}
                placeholder={intl.formatMessage({ id: 'CUSTOMER.SEARCH.IDENTITY_PLACEHOLDER' })}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                disabled={isSearching}
              />
            </div>
            <div className="flex items-end">
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleSearch}
                disabled={isSearching || !identityNumber.trim()}
              >
                {isSearching ? (
                  <>
                    <CircularProgress size={16} color="inherit" />
                    <FormattedMessage id="COMMON.SEARCHING" />
                  </>
                ) : (
                  <>
                    <KeenIcon icon="magnifier" />
                    <FormattedMessage id="COMMON.SEARCH" />
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Search Results */}
          {showResults && (
            <div className="mt-6">
              {searchResults.length > 0 ? (
                <>
                  <h4 className="text-lg font-semibold mb-4">
                    <FormattedMessage
                      id="CUSTOMER.SEARCH.RESULTS_COUNT"
                      values={{ count: searchResults.length }}
                    />
                  </h4>

                  <div className="space-y-3 max-h-[45vh] overflow-auto">
                    {searchResults.map((customer, idx) => (
                      <CustomerSearchResult key={idx} customer={customer} />
                    ))}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex justify-end items-center mt-6">
                    {selectedCustomer && (
                      <button
                        type="button"
                        className="btn btn-success"
                        onClick={handleAssignAndSave}
                        disabled={isAssigning}
                      >
                        {isAssigning ? (
                          <>
                            <CircularProgress size={16} color="inherit" />
                            <FormattedMessage id="CUSTOMER.SEARCH.ASSIGNING" />
                          </>
                        ) : (
                          <>
                            <KeenIcon icon="check" />
                            <FormattedMessage id="CUSTOMER.SEARCH.SELECT_AND_EDIT" />
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </>
              ) : (
                /* no results section */
                <div className="text-center py-8">
                  <KeenIcon icon="file-search" className="text-6xl text-gray-400 mb-4" />
                  <h4 className="text-lg font-semibold text-gray-700 mb-2">
                    <FormattedMessage id="CUSTOMER.SEARCH.NO_RESULTS" />
                  </h4>
                  <p className="text-gray-600 mb-6">
                    <FormattedMessage
                      id="CUSTOMER.SEARCH.NO_RESULTS_MESSAGE"
                      values={{ identityNumber }}
                    />
                  </p>
                  <Link to={'/customers/add-customer?newCustomer=true'} className="btn btn-primary">
                    <KeenIcon icon="plus" />
                    <FormattedMessage id="CUSTOMER.SEARCH.CREATE_NEW_CUSTOMER" />
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CustomerSearchPage;
