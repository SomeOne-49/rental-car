import React from 'react';
import { RentIcon } from '@/assets/svg';
import { MaintenanceIcon, ViolationsIcon } from '@/assets/svg/menu-icons-tsx';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { FormattedMessage } from 'react-intl';

export interface StatsData {
  reservations: {
    total: number;
    todayCount: number;
    unpaidAmount: number;
    paidAmount: number;
  };
  maintenance: {
    total: number;
    todayCount: number;
    unpaidAmount: number;
    paidAmount: number;
  };
  violations: {
    total: number;
    todayCount: number;
    unpaidAmount: number;
    paidAmount: number;
  };
}

interface CustomerStatsCardsProps {
  stats: StatsData;
  loading?: boolean;
}

const CustomerStatsCards: React.FC<CustomerStatsCardsProps> = ({ stats, loading }) => {
  const StatCard = ({
    icon,
    title,
    count,
    subtitle,
    unpaidAmount,
    paidAmount,
    iconBg,
    totalCount
  }: {
    icon: React.ReactNode;
    title: string;
    count: number;
    subtitle: string;
    unpaidAmount: number;
    paidAmount: number;
    iconBg: string;
    totalCount: string;
  }) => (
    <div className="card p-6 flex-1 min-w-0">
      <div className="flex justify-between items-center gap-4">
        <div className="flex items-center gap-4 grow">
          <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${iconBg}`}>
            {icon}
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              <FormattedMessage id={title} />
            </h3>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-bold text-gray-900">{count}</span>
              <span className="text-sm text-gray-500">
                <FormattedMessage id={subtitle} />
              </span>
            </div>
          </div>
        </div>
        <div className="flex flex-col items-end">
          <h5 className="font-bold text-xl">{totalCount}</h5>
          <p className="text-sm font-semibold text-gray-500">
            <FormattedMessage id={title} />
          </p>
        </div>
      </div>

      <hr className="my-6" />

      <div className="grid grid-cols-2 gap-4">
        <div>
          <div className="text-sm text-red-600 font-medium mb-1">
            <FormattedMessage id="VIOLATION.STATUS.PAID" />
          </div>
          <div className="flex items-center gap-1">
            <TrendingDown className="text-red-500" />
            <span className="text-lg font-bold text-gray-900">
              +${unpaidAmount.toLocaleString()}
            </span>
          </div>
        </div>

        <div>
          <div className="text-sm text-green-600 font-medium mb-1">
            <FormattedMessage id="VIOLATION.STATUS.UNPAID" />
          </div>
          <div className="flex items-center gap-1">
            <TrendingUp className="text-green-500" />
            <span className="text-lg font-bold text-gray-900">+${paidAmount.toLocaleString()}</span>
          </div>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex gap-4">
        <div className="card p-6 flex-1 min-w-0 animate-pulse">
          <div className="h-20 bg-gray-200 rounded"></div>
        </div>
        <div className="card p-6 flex-1 min-w-0 animate-pulse">
          <div className="h-20 bg-gray-200 rounded"></div>
        </div>
        <div className="card p-6 flex-1 min-w-0 animate-pulse">
          <div className="h-20 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-4">
      <StatCard
        icon={<RentIcon size={32} color="#FFFFFF" />}
        title="CUSTOMER.CARD_STATS.RESERVATIONS_TITLE"
        count={stats.reservations.todayCount}
        subtitle="COMMON.FOR_TODAY"
        unpaidAmount={stats.reservations.unpaidAmount}
        paidAmount={stats.reservations.paidAmount}
        iconBg="bg-green-500"
        totalCount={stats.reservations.total.toString()}
      />

      <StatCard
        icon={<MaintenanceIcon size={32} fill="#FFFFFF" />}
        title="CUSTOMER.CARD_STATS.MAINTENANCE_TITLE"
        count={stats.maintenance.todayCount}
        subtitle="COMMON.FOR_TODAY"
        unpaidAmount={stats.maintenance.unpaidAmount}
        paidAmount={stats.maintenance.paidAmount}
        iconBg="bg-orange-500"
        totalCount={stats.maintenance.total.toString()}
      />

      <StatCard
        icon={<ViolationsIcon size={32} fill="#FFFFFF" />}
        title="CUSTOMER.CARD_STATS.VIOLATIONS_TITLE"
        count={stats.violations.todayCount}
        subtitle="COMMON.FOR_TODAY"
        unpaidAmount={stats.violations.unpaidAmount}
        paidAmount={stats.violations.paidAmount}
        iconBg="bg-red-500"
        totalCount={stats.violations.total.toString()}
      />
    </div>
  );
};

export default CustomerStatsCards;
