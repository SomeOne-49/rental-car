import React, { useEffect, useState } from 'react';
import { getReservationsBy } from '@/api/reservations';
import { getMaintenance } from '@/api/maintenance';
import { getViolations } from '@/api/cars';
import { RentIcon } from '@/assets/svg';
import { MaintenanceIcon, ViolationsIcon } from '@/assets/svg/menu-icons-tsx';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { FormattedMessage } from 'react-intl';

interface CustomerStatsCardsProps {
  customerId: string;
}

interface StatsData {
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

const CustomerStatsCards: React.FC<CustomerStatsCardsProps> = ({ customerId }) => {
  const [stats, setStats] = useState<StatsData>({
    reservations: { total: 0, todayCount: 0, unpaidAmount: 0, paidAmount: 0 },
    maintenance: { total: 0, todayCount: 0, unpaidAmount: 0, paidAmount: 0 },
    violations: { total: 0, todayCount: 0, unpaidAmount: 0, paidAmount: 0 }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const today = new Date().toISOString().split('T')[0];

        // Fetch reservations
        const reservationsData = await getReservationsBy(
          { pageIndex: 0, pageSize: 100 },
          customerId
        );

        const todayReservations = reservationsData.data.filter((reservation) =>
          reservation.createdAt?.startsWith(today)
        );

        const reservationStats = {
          total: reservationsData.data.length,
          todayCount: todayReservations.length,
          unpaidAmount: reservationsData.data
            .filter((r) => r.status !== 'COMPLETED')
            .reduce((sum, r) => sum + (r.totalAmount || 0), 0),
          paidAmount: reservationsData.data
            .filter((r) => r.status === 'COMPLETED')
            .reduce((sum, r) => sum + (r.totalAmount || 0), 0)
        };

        // Fetch maintenance data
        const maintenanceData = await getMaintenance(
          {
            pageIndex: 0,
            pageSize: 100,
            filters: [{ id: 'customerId', value: customerId }]
          },
          'customer'
        );

        const todayMaintenance = maintenanceData.data.filter((maintenance) => {
          const maintenanceDate = maintenance.startDate.toISOString().split('T')[0];
          return maintenanceDate === today;
        });

        const maintenanceStats = {
          total: maintenanceData.data.length,
          todayCount: todayMaintenance.length,
          unpaidAmount: maintenanceData.data
            .filter((m) => m.status !== 'finished')
            .reduce((sum, m) => sum + (m.amount || 0), 0),
          paidAmount: maintenanceData.data
            .filter((m) => m.status === 'finished')
            .reduce((sum, m) => sum + (m.amount || 0), 0)
        };

        // Fetch violations data
        const violationsData = await getViolations(
          {
            pageIndex: 0,
            pageSize: 100,
            filters: [{ id: 'customerId', value: customerId }]
          },
          'customer'
        );

        const todayViolations = violationsData.data.filter((violation) => {
          const violationDate = violation.date.toISOString().split('T')[0];
          return violationDate === today;
        });

        const violationStats = {
          total: violationsData.data.length,
          todayCount: todayViolations.length,
          unpaidAmount: violationsData.data
            .filter((v) => v.status !== 'paid')
            .reduce((sum, v) => sum + (v.price || 0), 0),
          paidAmount: violationsData.data
            .filter((v) => v.status === 'paid')
            .reduce((sum, v) => sum + (v.price || 0), 0)
        };

        setStats({
          reservations: reservationStats,
          maintenance: maintenanceStats,
          violations: violationStats
        });
      } catch (error) {
        console.error('Failed to fetch customer stats:', error);
      } finally {
        setLoading(false);
      }
    };

    if (customerId) {
      fetchStats();
    }
  }, [customerId]);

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
