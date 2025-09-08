import { DriverList } from './blocks/Drivers';
import { MaintenanceViolationTable } from '@/components/blocks/maintenance-and-violations';
import { MileageEngineGraph } from './blocks/MileageEngineGraph';
import { MovingDeviceChart } from './blocks/MovingDeviceChart';
import { Notifications } from './blocks/Notifications';
import { VehicleList } from './blocks/Vehicles';
import { CustomerList } from './blocks/CustomerList';
import { isAppRentACar } from '@/config/apptype';
import { ReservationList } from './blocks/ReservationList';
import { useStatsData } from '@/hooks/useStatsData';
import CustomerStatsCards from '../customer/customer-details/blocks/CustomerStatsCards';
import { OrderMetrics } from './blocks/OrderMetrics';
import { useState } from 'react';
import { FormattedMessage } from 'react-intl';

export type PeriodFilter = 'year' | 'month' | 'week' | 'day';

const DashboardContent = () => {
  // Add filters state management
  const [selectedPeriod, setSelectedPeriod] = useState<PeriodFilter>('day');

  // Map PeriodFilter to DateFilter type for useStatsData
  const periodToDateFilter = {
    day: 'TODAY',
    week: 'THIS_WEEK',
    month: 'THIS_MONTH',
    year: 'THIS_YEAR'
  } as const;

  const { stats } = useStatsData({
    dateFilter: periodToDateFilter[selectedPeriod as PeriodFilter]
  });

  return (
    <div className="grid gap-5 lg:gap-7.5 max-w-[calc(100vw-3rem)]">
      {/* Dashboard Filters */}
      <div className="card">
        <div className="card-body grid gap-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-1">
                <FormattedMessage id="DASHBOARD.ORDER_METRICS.TITLE" />
              </h3>
              <p className="text-sm text-gray-500">
                <FormattedMessage id="DASHBOARD.ORDER_METRICS.ORDERS" />
              </p>
            </div>

            <div className="flex items-center gap-1">
              {(['day', 'week', 'month', 'year'] as PeriodFilter[]).map((period) => (
                <button
                  key={period}
                  onClick={() => setSelectedPeriod(period)}
                  className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                    selectedPeriod === period
                      ? 'bg-gray-900 text-white dark:bg-gray-300 dark:text-gray-900'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  <FormattedMessage id={`DASHBOARD.ORDER_METRICS.FILTER.${period.toUpperCase()}`} />
                </button>
              ))}
            </div>
          </div>
          {isAppRentACar && (
            <div className="grid lg:grid-cols-3 gap-5 lg:gap-7.5 items-stretch">
              <div className="lg:col-span-3">
                <CustomerStatsCards stats={stats} showAllStats />
              </div>
            </div>
          )}

          {isAppRentACar && (
            <div className="grid lg:grid-cols-3 gap-5 lg:gap-7.5 items-stretch">
              <div className="lg:col-span-3">
                <OrderMetrics dateFilter={periodToDateFilter[selectedPeriod]} />
              </div>
            </div>
          )}

          {isAppRentACar && (
            <div className="grid lg:grid-cols-3 gap-5 lg:gap-7.5 items-stretch">
              <div className="lg:col-span-3">
                <ReservationList dateFilter={periodToDateFilter[selectedPeriod]} />
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-5 lg:gap-7.5 items-stretch">
        <div className="lg:col-span-1 h-full">
          <MovingDeviceChart />
        </div>

        <div className="lg:col-span-2 min-h-[460px] max-h-[500px]">
          <MileageEngineGraph />
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-5 lg:gap-7.5 items-stretch">
        <div className="lg:col-span-1 h-[499px]">
          <Notifications withSearch />
        </div>

        <div className="lg:col-span-2 h-[499px] max-w-[calc(100vw-3rem)]">
          <MaintenanceViolationTable />
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-5 lg:gap-7.5 items-stretch">
        <div className="lg:col-span-3">
          <VehicleList />
        </div>
      </div>

      {!isAppRentACar && (
        <div className="grid lg:grid-cols-3 gap-5 lg:gap-7.5 items-stretch">
          <div className="lg:col-span-3">
            <DriverList />
          </div>
        </div>
      )}

      {isAppRentACar && (
        <div className="grid lg:grid-cols-3 gap-5 lg:gap-7.5 items-stretch">
          <div className="lg:col-span-3">
            <CustomerList />
          </div>
        </div>
      )}
    </div>
  );
};

export { DashboardContent };
