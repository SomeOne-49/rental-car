import React from 'react';
import { RentIcon } from '@/assets/svg';
import {
  CustomerIcon,
  MaintenanceIcon,
  VehicleIcon,
  ViolationsIcon
} from '@/assets/svg/menu-icons-tsx';
import { DollarSign } from 'lucide-react';
import { FormattedMessage } from 'react-intl';
import { Link } from 'react-router';
import { IViolationStats } from '@/api/violation';
import { IMaintenanceStats } from '@/api/maintenance';
import { ReservationStats } from '@/api/reservations';
import { VehicleStats } from '@/api/cars';
import { CustomerStats } from '@/api/customers';
import { PaymentStats } from '@/api';

interface StatItem {
  title: string;
  count: number;
  sign?: string; // '+', '-', '$', etc
  color: string; // 'red', 'green', 'blue', etc
}

export interface StatsData {
  reservations: ReservationStats;
  maintenance: IMaintenanceStats;
  violations: IViolationStats;
  vehicles?: VehicleStats;
  customers?: CustomerStats;
  payments?: PaymentStats;
}

interface CustomerStatsCardsProps {
  stats: StatsData;
  loading?: boolean;
  showAllStats?: boolean;
  showTotal?: boolean;
}

const CustomerStatsCards: React.FC<CustomerStatsCardsProps> = ({
  stats,
  loading,
  showAllStats,
  showTotal = false
}) => {
  const StatCard = ({
    link,
    icon,
    title,
    iconBg,
    totalCount,
    items
  }: {
    link: string;
    icon: React.ReactNode;
    title: string;
    iconBg: string;
    totalCount: string;
    items: StatItem[];
  }) => (
    <Link to={link} className="flex-1">
      <div className="card p-6 flex-1 min-w-0">
        <div className="flex justify-between items-center gap-4 mb-4">
          <div className="flex items-center gap-4 grow">
            <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${iconBg}`}>
              {icon}
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                <FormattedMessage id={title} />
              </h3>
            </div>
          </div>
          <div className="flex flex-col items-center">
            <h5 className="font-bold text-xl">{totalCount}</h5>
            <p className="text-sm font-semibold text-gray-500">
              <FormattedMessage id={title} />
            </p>
          </div>
        </div>

        <div className={`${showTotal ? 'grid grid-cols-3' : 'flex'} items-start gap-3`}>
          {items.map((item, index) => (
            <div key={index} className={`flex-1 card p-4 !shadow-none h-full justify-between`}>
              <div className={`text-sm text-${item.color}-600 font-medium text-center mb-1`}>
                <FormattedMessage id={item.title} />
              </div>
              <div className="flex items-center gap-1 justify-center">
                <span className="text-lg font-bold text-gray-900">
                  {item.sign}
                  {item.count?.toLocaleString() || 0}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Link>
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
    <div className={`grid gap-4 ${showTotal ? 'grid-cols-2' : 'grid-cols-1'}`}>
      {showAllStats && (
        <StatCard
          link="/reservations/reservation"
          icon={<RentIcon size={32} color="#FFFFFF" />}
          title="CUSTOMER.CARD_STATS.RESERVATIONS_TITLE"
          iconBg="bg-green-500"
          totalCount={stats.reservations.total.toString()}
          items={[
            {
              title: 'RESERVATION.STATUS.UNCONFIRMED',
              count: stats.reservations.unconfirmed,
              sign: '',
              color: 'red'
            },
            {
              title: 'RESERVATION.STATUS.COMPLETED',
              count: stats.reservations.completed,
              sign: '',
              color: 'green'
            },
            ...(!showTotal
              ? [
                  {
                    title: 'COMMON.INPROGRESS',
                    count: stats.reservations.inprogress,
                    sign: '',
                    color: 'blue'
                  },
                  {
                    title: 'COMMON.UNCONFIRMED_AMOUNT',
                    count: stats.reservations.unconfirmedAmount,
                    sign: '$',
                    color: 'red'
                  },
                  {
                    title: 'COMMON.COMPLETED_AMOUNT',
                    count: stats.reservations.completedAmount,
                    sign: '$',
                    color: 'green'
                  },
                  {
                    title: 'COMMON.CANCELED',
                    count: stats.reservations.canceled,
                    sign: '',
                    color: 'red'
                  }
                ]
              : [
                  {
                    title: 'COMMON.TOTAL_AMOUNT',
                    count: stats.reservations.totalAmount,
                    sign: '$',
                    color: 'green'
                  }
                ])
          ]}
        />
      )}

      <StatCard
        link="/maintenance/maintenance"
        icon={<MaintenanceIcon size={32} fill="#FFFFFF" />}
        title="CUSTOMER.CARD_STATS.MAINTENANCE_TITLE"
        iconBg="bg-orange-500"
        totalCount={stats.maintenance.total.toString()}
        items={[
          {
            title: 'COMMON.ONGOING',
            count: stats.maintenance.ongoing,
            sign: '',
            color: 'red'
          },
          {
            title: 'COMMON.FINISHED',
            count: stats.maintenance.finished,
            sign: '',
            color: 'green'
          },
          ...(!showTotal
            ? [
                {
                  title: 'COMMON.ONGOING_AMOUNT',
                  count: stats.maintenance.ongoingAmount,
                  sign: '$',
                  color: 'red'
                },
                {
                  title: 'COMMON.FINISHED_AMOUNT',
                  count: stats.maintenance.finishedAmount,
                  sign: '$',
                  color: 'green'
                }
              ]
            : [
                {
                  title: 'COMMON.TOTAL_AMOUNT',
                  count: stats.maintenance.totalAmount,
                  sign: '$',
                  color: 'green'
                }
              ])
        ]}
      />

      <StatCard
        link="/Violation/Violation"
        icon={<ViolationsIcon size={32} fill="#FFFFFF" />}
        title="CUSTOMER.CARD_STATS.VIOLATIONS_TITLE"
        iconBg="bg-red-500"
        totalCount={stats.violations.total.toString()}
        items={[
          {
            title: 'VIOLATION.STATUS.UNPAID',
            count: stats.violations.unpaid,
            sign: '',
            color: 'red'
          },
          {
            title: 'VIOLATION.STATUS.PAID',
            count: stats.violations.paid,
            sign: '',
            color: 'green'
          },
          ...(!showTotal
            ? [
                {
                  title: 'VIOLATION.STATUS.UNPAID_AMOUNT',
                  count: stats.violations.unpaidAmount,
                  sign: '$',
                  color: 'red'
                },
                {
                  title: 'VIOLATION.STATUS.PAID_AMOUNT',
                  count: stats.violations.paidAmount,
                  sign: '$',
                  color: 'green'
                }
              ]
            : [
                {
                  title: 'COMMON.TOTAL_AMOUNT',
                  count: stats.violations.totalAmount,
                  sign: '$',
                  color: 'green'
                }
              ])
        ]}
      />

      {showAllStats && stats.vehicles && (
        <StatCard
          link="/vehicles/vehicle"
          icon={<VehicleIcon size={32} fill="#FFFFFF" />}
          title="CUSTOMER.CARD_STATS.VEHICLES_TITLE"
          totalCount={stats.vehicles.total.toString()}
          iconBg="bg-blue-500"
          items={[
            {
              title: 'COMMON.AVAILABLE',
              count: stats.vehicles.available,
              sign: '',
              color: 'green'
            },
            {
              title: 'COMMON.INRENT',
              count: stats.vehicles.inRent,
              sign: '',
              color: 'blue'
            },
            {
              title: 'COMMON.INMAINTENANCE',
              count: stats.vehicles.inMaintenance,
              sign: '',
              color: 'red'
            }
          ]}
        />
      )}

      {showAllStats && stats.customers && (
        <StatCard
          link="/customers/customer"
          icon={<CustomerIcon size={32} fill="#FFFFFF" />}
          title="CUSTOMER.CARD_STATS.CUSTOMERS_TITLE"
          totalCount={stats.customers.total.toString()}
          iconBg="bg-blue-500"
          items={[
            {
              title: 'COMMON.TURKISH',
              count: stats.customers.turkishCount,
              sign: '',
              color: 'blue'
            },
            {
              title: 'COMMON.FOREIGN',
              count: stats.customers.foreignCount,
              sign: '',
              color: 'green'
            },
            {
              title: 'COMMON.COMPANY',
              count: stats.customers.companyCount,
              sign: '',
              color: 'green'
            },
            {
              title: 'COMMON.ACTIVE',
              count: stats.customers.active,
              sign: '',
              color: 'green'
            },
            {
              title: 'COMMON.INACTIVE',
              count: stats.customers.inactive,
              sign: '',
              color: 'green'
            }
          ]}
        />
      )}

      {showAllStats && stats.payments && (
        <StatCard
          link="#"
          icon={<DollarSign size={32} color="#FFFFFF" />}
          title="CUSTOMER.CARD_STATS.PAYMENTS_TITLE"
          totalCount={stats.payments.total.toString()}
          iconBg="bg-purple-500"
          items={[
            {
              title: 'COMMON.TOTALREVENUE',
              count: stats.payments.totalPaid,
              color: 'green'
            },
            {
              title: 'COMMON.TOTALREFUND',
              count: stats.payments.totalRefund,
              color: 'red'
            },
            {
              title: 'COMMON.TOTAL_PAID',
              count: stats.payments.totalPaidAmount,
              sign: '$',
              color: 'green'
            },
            {
              title: 'COMMON.TOTAL_UNPAID',
              count: stats.payments.totalRefundAmount,
              sign: '$',
              color: 'red'
            }
          ]}
        />
      )}
    </div>
  );
};

export default CustomerStatsCards;
