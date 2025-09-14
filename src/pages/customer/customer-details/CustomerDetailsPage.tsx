import { getCustomerDetails, CustomerDetails } from '@/api/customers';
import { Container } from '@/components';
import { PaymentDataGrid } from '@/components/payments/PaymentDataGrid';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router';
import FileList from '@/components/FileList';
import { FormattedMessage, useIntl } from 'react-intl';
import { useAppRouting } from '@/routing/useAppRouting';
import Toolbar from './blocks/Toolbar';
import CustomerStatsCards from './blocks/CustomerStatsCards';
import { MaintenanceViolationTable } from '@/components/blocks/maintenance-and-violations';
import { CustomerReservations } from './blocks/CustomerResrvations';
import { useStatsData } from '@/hooks/useStatsData';
import ReservationCustomerInfo from '@/components/blocks/reservation-details/ReservationCustomerInfo';

const CustomerDetailsPage = () => {
  const intl = useIntl();
  const { id } = useParams();
  const navigate = useAppRouting();
  const [customer, setCustomer] = useState<CustomerDetails | null>(null);
  const { stats } = useStatsData({ customerId: id });

  const refetchCustomer = useCallback(() => {
    if (!id) return;
    getCustomerDetails(id)
      .then((data) => {
        setCustomer(data);
      })
      .catch(() => {
        navigate('/error/404');
      });
  }, [id, navigate]);

  useEffect(() => {
    refetchCustomer();
  }, [refetchCustomer]);

  const files = useMemo(() => {
    if (!customer) return [];

    return [
      {
        name: intl.formatMessage({ id: 'CUSTOMER.ADD.DOCUMENTS.TAX_NUMBER_PHOTO' }),
        url: customer.taxNumberPhoto ?? undefined
      },
      {
        name: intl.formatMessage({ id: 'CUSTOMER.ADD.DOCUMENTS.COMPANY_LOGO_PHOTO' }),
        url: customer.companyLogoPhoto ?? undefined
      },
      {
        name: intl.formatMessage({ id: 'CUSTOMER.ADD.DOCUMENTS.FRONT_NATIONAL_ID_PHOTO' }),
        url: customer.frontNationalIdPhoto ?? undefined
      },
      {
        name: intl.formatMessage({ id: 'CUSTOMER.ADD.DOCUMENTS.BACK_NATIONAL_ID_PHOTO' }),
        url: customer.backNationalIdPhoto ?? undefined
      },
      {
        name: intl.formatMessage({ id: 'CUSTOMER.ADD.DOCUMENTS.PASSPORT_PHOTO' }),
        url: customer.passportPhoto ?? undefined
      },
      {
        name: intl.formatMessage({ id: 'CUSTOMER.ADD.DOCUMENTS.LAST_ENTRY_PHOTO' }),
        url: customer.lastEntryPhoto ?? undefined
      },
      {
        name: intl.formatMessage({ id: 'CUSTOMER.ADD.DOCUMENTS.FRONT_DRIVING_LICENSE_PHOTO' }),
        url: customer.frontDrivingLicensePhoto ?? undefined
      },
      {
        name: intl.formatMessage({ id: 'CUSTOMER.ADD.DOCUMENTS.BACK_DRIVING_LICENSE_PHOTO' }),
        url: customer.backDrivingLicensePhoto ?? undefined
      }
    ];
  }, [customer, intl]);

  if (!id) {
    navigate('/error/404');
    return null;
  }

  if (!customer) {
    return null;
  }

  const getValue = (value: number | null | undefined, fallback: string = 'NA'): string => {
    return value !== null && value !== undefined ? value.toString() : fallback;
  };
  const distanceMetrics = [
    {
      title: 'CUSTOMER.CARD_STATS.RESERVATIONS_TITLE',
      value: getValue(stats.reservations.total),
      classes: 'w-1/4'
    },
    {
      title: 'COMMON.TOTAL_AMOUNT',
      value: getValue(stats.reservations.totalAmount),
      classes: 'w-1/4',
      unit: '$'
    },
    {
      title: 'RESERVATION.STATUS.COMPLETED',
      value: getValue(stats.reservations.confirmed),
      classes: 'w-1/4'
    },
    {
      title: 'RESERVATION.STATUS.UNCONFIRMED',
      value: getValue(stats.reservations.unconfirmed),
      classes: 'w-1/4'
    }
  ] as Array<{
    title: string;
    value: string;
    unit?: string;
    classes: string;
  }>;

  return (
    <Container className="mb-10 flex flex-col gap-6">
      <Toolbar name={customer.fullName} />

      {/* <div className="card shadow-md rounded-lg overflow-hidden">
        <div className="card-body p-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">{customer.fullName}</h2>
            {customer.identityType && (
              <p className="text-gray-400">
                <FormattedMessage id={identityTypeKey(customer.identityType)} />
              </p>
            )}
          </div>
          <CustomerStatusDropdown customer={customer} refetchCustomers={refetchCustomer} />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 px-6 pb-6 justify-center">
          <div className="flex items-center space-x-1 text-gray-600">
            <CalendarIcon />
            <span>{customer.dateOfBirth}</span>
          </div>
          <div className="flex items-center space-x-1 text-gray-600">
            <MailIcon />
            <span>{customer.email}</span>
          </div>
          <div className="flex items-center space-x-1 text-gray-600">
            <PhoneIcon />
            <span>
              {customer.firstPhoneCode} {customer.firstPhone}
            </span>
          </div>
          <div className="flex items-center space-x-1 text-gray-600">
            <PhoneIcon />
            <span>
              {customer.secondPhoneCode} {customer.secondPhone}
            </span>
          </div>
          <div className="flex items-center space-x-1 text-gray-600">
            <MapIcon />
            <span>{customer.country}</span>
          </div>
          <div className="flex items-center space-x-1 text-gray-600">
            <MapIcon />
            <span>{customer.city}</span>
          </div>
          <div className="flex items-center space-x-1 text-gray-600">
            <MapIcon />
            <span>{customer.address}</span>
          </div>
        </div>
      </div> */}

      <div className="grid xl:grid-cols-3 gap-4">
        <ReservationCustomerInfo customer={customer} />
        <div className="grid gap-4 col-span-2">
          <div className="grid grid-cols-4 gap-4">
            {distanceMetrics.map((item) => (
              <div
                key={item.value}
                className={`card px-4 py-6 !shadow-none text-center h-full justify-between`}
              >
                <h3 className="text-sm text-gray-600 mb-2">
                  <FormattedMessage id={item.title} />
                </h3>
                <div className="text-xl font-bold text-gray-900">
                  {item.unit && (
                    <span className="text-lg font-medium text-gray-500 ms-1">{item.unit}</span>
                  )}
                  {item.value}
                </div>
              </div>
            ))}
          </div>
          <CustomerStatsCards stats={stats} showTotal={true} />
        </div>
      </div>
      <CustomerReservations id={customer.id} name={customer.fullName} />

      {/* MaintenanceViolationTable */}
      <div className="w-full mt-6  max-w-[95vw] overflow-hidden">
        {customer && <MaintenanceViolationTable id={customer?.id} context="customer" />}
      </div>

      {/* PaymentDataGrid */}
      <div className="card shadow-md rounded-lg overflow-hidden">
        <div className="card-body p-6">
          <PaymentDataGrid
            mode="customer"
            customerId={customer.id}
            customerFullName={customer.fullName}
          />
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div>
          <h2 className="text-xl font-semibold mb-4 text-dark dark:text-white/70">
            <FormattedMessage id="VEHICLE.DETAILS.DOCUMENTS" />
          </h2>
          <div className="max-h-72 overflow-auto">
            <FileList files={files} />
          </div>
        </div>
      </div>
    </Container>
  );
};

export default CustomerDetailsPage;
