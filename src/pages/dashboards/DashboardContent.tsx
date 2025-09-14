import { DriverList } from './blocks/Drivers';
import { MaintenanceViolationTable } from '@/components/blocks/maintenance-and-violations';
import { MileageEngineGraph } from './blocks/MileageEngineGraph';
import { MovingDeviceChart } from './blocks/MovingDeviceChart';
import { Notifications } from './blocks/Notifications';
import { VehicleList } from './blocks/Vehicles';
import { isAppRentACar } from '@/config/apptype';
import { useStatsData } from '@/hooks/useStatsData';
import CustomerStatsCards from '../customer/customer-details/blocks/CustomerStatsCards';
import { OrderMetrics } from './blocks/OrderMetrics';

export type PeriodFilter = 'year' | 'month' | 'week' | 'day';

const DashboardContent = ({ selectedPeriod = 'day' }: { selectedPeriod?: PeriodFilter }) => {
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
      {isAppRentACar && (
        <div>
          <div className="grid gap-5">
            <div className="grid lg:grid-cols-3 gap-5 lg:gap-7.5 items-stretch">
              <div className="lg:col-span-3">
                <CustomerStatsCards stats={stats} showAllStats />
              </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-5 lg:gap-7.5 items-stretch">
              <div className="lg:col-span-3">
                <OrderMetrics dateFilter={periodToDateFilter[selectedPeriod]} />
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-5 lg:gap-7.5 items-stretch">
        <div className="lg:col-span-1 h-full">
          <MovingDeviceChart />
        </div>

        <div className="lg:col-span-2 min-h-[460px] max-h-[500px]">
          <MileageEngineGraph />
        </div>
      </div>

      {!isAppRentACar && (
        <>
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

          <div className="grid lg:grid-cols-3 gap-5 lg:gap-7.5 items-stretch">
            <div className="lg:col-span-3">
              <DriverList />
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export { DashboardContent };
