import { CustomerDetails } from '@/api/customers';
import { KeenIcon } from '@/components/keenicons';

import { FormattedMessage } from 'react-intl';

const ReservationCustomerInfo = ({ customer }: { customer: CustomerDetails }) => {
  const formatDate = (date: string) => {
    if (!date) return '--';
    const d = new Date(date);
    return d
      .toLocaleDateString('en-US', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      })
      .replace(/\//g, '-');
  };

  // Calculate age from date of birth
  const calculateAge = () => {
    if (!customer?.dateOfBirth) return 22;
    const today = new Date();
    const birthDate = new Date(customer.dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  return (
    <div className="card p-5">
      {/* Customer Name and Age */}
      <div className="flex items-start justify-between mb-6 border-b pb-3 border-gray-500">
        <div>
          <h3 className="text-xl font-bold text-gray-900">{customer?.fullName || 'Brad Dennis'}</h3>
          <div className="text-sm text-gray-500 capitalize">
            {customer?.nationality || 'Turkish'}
          </div>
        </div>
        <div className="card flex-row gap-2 px-8 py-2 items-center">
          <div className="text-xl font-bold text-gray-900">{calculateAge()}</div>
          <div className="text-sm text-gray-500">
            <FormattedMessage id="RESERVATION.CUSTOMER_DETAIL.YEAR" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6 flex-1">
        {/* License Details */}
        <div className="flex justify-around flex-col">
          <div className="text-xs text-gray-500 mb-1">
            <FormattedMessage id="RESERVATION.CUSTOMER_DETAIL.LICENSE_ISSUE_DATE" />
          </div>
          {customer?.licenseIssueDate ? (
            <div className="flex items-center gap-2">
              <KeenIcon icon="calendar" className="text-gray-500" />
              <span className="text-sm text-gray-700 line-clamp-1">
                {formatDate(customer?.licenseIssueDate)}
              </span>
            </div>
          ) : (
            '--'
          )}
        </div>
        <div className="flex justify-around flex-col gap-1">
          <div className="text-xs text-gray-500 mb-1">
            <FormattedMessage id="RESERVATION.CUSTOMER_DETAIL.LICENSE_EXPIRY_DATE" />
          </div>
          {customer?.licenseExpiryDate ? (
            <div className="flex items-center gap-2">
              <KeenIcon icon="calendar" className="text-gray-500" />
              <span className="text-sm text-gray-700 line-clamp-1">
                {formatDate(customer?.licenseExpiryDate)}
              </span>
            </div>
          ) : (
            '--'
          )}
        </div>
        {/* Contact Details */}
        <div className="flex items-center gap-2">
          <KeenIcon icon="flag" className="text-gray-500" />
          <span className="text-sm text-gray-700 line-clamp-1">{customer?.country}</span>
        </div>
        <div className="flex items-center gap-2">
          <KeenIcon icon="sms" className="text-gray-500" />
          <span className="text-sm text-gray-700 line-clamp-1" dir="ltr">
            {customer?.email}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <KeenIcon icon="geolocation" className="text-gray-500" />
          <span className="text-sm text-gray-700 line-clamp-1">{customer?.city}</span>
        </div>
        <div className="flex items-center gap-2">
          <KeenIcon icon="phone" className="text-gray-500" />
          <span className="text-sm text-gray-700 line-clamp-1" dir="ltr">
            {customer.firstPhoneCode} {customer.firstPhone}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <KeenIcon icon="map" className="text-gray-500" />
          <span className="text-sm text-gray-700 line-clamp-1">{customer?.address}</span>
        </div>
        <div className="flex items-center gap-2">
          <KeenIcon icon="phone" className="text-gray-500" />
          <span className="text-sm text-gray-700 line-clamp-1" dir="ltr">
            {customer.secondPhoneCode} {customer.secondPhone}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ReservationCustomerInfo;
