import { CustomerDetails, getCustomers } from '@/api/customers';
import { KeenIcon } from '@/components';
import { Skeleton } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useFormikContext } from 'formik';
import { useEffect, useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { AutoSizer, List } from 'react-virtualized';

interface CustomerSearchProps {
  value?: string;
  onChange?: (customerId: string) => void;
  initialCustomer?: {
    id: string;
    name?: string;
  };
  place?: 'top' | 'bottom';
  required?: boolean;
  className?: string;
  name?: string;
  error?: string;
}

export const CustomerSearch = ({
  value,
  onChange,
  initialCustomer,
  place = 'top',
  required = false,
  className = '',
  name = 'customerId',
  error
}: CustomerSearchProps) => {
  const { formatMessage } = useIntl();

  const [shownCustomers, setShownCustomers] = useState<CustomerDetails[]>([]);
  const [focused, setFocused] = useState(false);
  const [hovered, setHovered] = useState(false);

  const [privateSearch, setPrivateSearch] = useState('');
  const { setFieldValue } = useFormikContext<any>();

  useEffect(() => {
    if (initialCustomer?.id && !value) {
      setPrivateSearch(initialCustomer.name || '');
    } else if (!value) {
      setPrivateSearch('');
    }
  }, [initialCustomer, value]);

  useEffect(() => {
    if (value) {
      const foundCustomer = shownCustomers.find((x) => x.id === value);
      if (foundCustomer) {
        setPrivateSearch(foundCustomer.fullName || '');
      }
    } else {
      setPrivateSearch('');
    }
  }, [value, shownCustomers]);

  // New effect to handle initial customer ID without name
  useEffect(() => {
    if (initialCustomer?.id && !initialCustomer?.name && shownCustomers.length > 0 && !value) {
      const foundCustomer = shownCustomers.find((x) => x.id === initialCustomer.id);
      if (foundCustomer) {
        setPrivateSearch(foundCustomer.fullName || '');
      }
    }
  }, [initialCustomer, shownCustomers, value]);

  const { data: customers } = useQuery({
    queryKey: ['customers', privateSearch || 'initial'],
    queryFn: async () =>
      (await getCustomers({ start: 0, end: 50, search: privateSearch, status: true })).data
  });

  useEffect(() => {
    if (initialCustomer?.id && onChange && !value) {
      onChange(initialCustomer.id);
    }
  }, [initialCustomer, onChange, value]);

  useEffect(() => {
    const cstmrs = customers || [];
    if (privateSearch) {
      const filtered = cstmrs.filter(
        (cstmr) =>
          cstmr.fullName?.toLowerCase().includes(privateSearch.toLowerCase()) ||
          cstmr.companyName?.toLowerCase().includes(privateSearch.toLowerCase())
      );
      setShownCustomers(filtered);
    } else {
      setShownCustomers(cstmrs);
    }
  }, [privateSearch, customers]);

  return (
    <>
      <div className={`input shrink-0 relative ${className}`}>
        <input type="hidden" name={name} value={value || ''} />
        <input
          type="text"
          placeholder={formatMessage({ id: 'CUSTOMER.SEARCH.PLACEHOLDER' })}
          value={privateSearch}
          onChange={(e) => setPrivateSearch(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          required={required}
          className={error ? 'border-red-500' : ''}
        />
        <button
          className="btn btn-icon"
          type="button"
          onClick={() => {
            onChange?.('');
            setPrivateSearch('');
            setFieldValue('customerId', '');
            setFieldValue('initialCustomer', { id: '', name: '' });
          }}
        >
          <KeenIcon icon="cross" />
        </button>
        {(focused || hovered) && (
          <div
            className={`absolute ${place === 'top' ? 'bottom' : 'top'}-[calc(100%+4px)] px-2 left-0 w-full max-h-96 card dark:border-gray-200 mt-1 z-50`}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
          >
            {!customers ? (
              <div className="p-2">
                <FormattedMessage id="COMMON.LOADING" />
              </div>
            ) : (
              <AutoSizer disableHeight>
                {({ width }) => (
                  <List
                    className="scrollable-y !overflow-x-hidden"
                    height={384}
                    width={width}
                    rowCount={shownCustomers.length}
                    rowHeight={44}
                    rowRenderer={({ key, index, style }) => {
                      const customer = shownCustomers[index];

                      if (!customer) {
                        return <Skeleton key={key} style={style} />;
                      }

                      return (
                        <div key={key} style={style}>
                          <div
                            key={customer.id}
                            className="p-2 hover:bg-gray-100 flex justify-between items-center gap-2 cursor-pointer"
                            onClick={() => {
                              onChange?.(customer.id);
                              setHovered(false);
                            }}
                          >
                            <span>
                              {[customer.fullName, customer.idNumber]
                                .filter((item) => Boolean(item))
                                .join(' | ')}
                            </span>
                          </div>
                        </div>
                      );
                    }}
                  />
                )}
              </AutoSizer>
            )}
          </div>
        )}
      </div>
      {error && <div className="text-red-500 text-xs mt-1">{error}</div>}
    </>
  );
};
