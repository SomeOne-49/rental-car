import { useEffect, useState } from 'react';
import { getReservationsStats, ReservationStats } from '@/api/reservations';
import { getMaintenanceStats, IMaintenanceStats } from '@/api/maintenance';
import { getViolationStats, IViolationStats } from '@/api/violation';
import { getVehiclesStats, VehicleStats } from '@/api/cars';
import { CustomerStats, getCustomersStats } from '@/api/customers';
import { paymentApi, PaymentStats } from '@/api';
export interface StatsData {
  reservations: ReservationStats;
  maintenance: IMaintenanceStats;
  violations: IViolationStats;
  vehicles: VehicleStats;
  customers: CustomerStats;
  payments: PaymentStats;
}

// Date filter types
export type DateFilter = 'TODAY' | 'THIS_WEEK' | 'THIS_MONTH' | 'THIS_YEAR';

// Updated options interface
interface UseStatsDataOptions {
  customerId?: string;
  reservationId?: string;
  dateFilter?: DateFilter;
  enabled?: boolean;
}

// Stats API parameters interface
interface StatsApiParams {
  dateFilter?: DateFilter;
  customerId?: string;
  reservationId?: string;
}

export const useStatsData = (options: UseStatsDataOptions = {}) => {
  const { customerId, reservationId, dateFilter, enabled = true } = options;
  console.log(dateFilter);

  const [stats, setStats] = useState<StatsData>({
    reservations: {
      total: 0,
      unconfirmed: 0,
      confirmed: 0,
      inprogress: 0,
      canceled: 0,
      completed: 0,
      totalAmount: 0,
      unconfirmedAmount: 0,
      confirmedAmount: 0,
      inprogressAmount: 0,
      canceledAmount: 0,
      completedAmount: 0
    },
    maintenance: {
      total: 0,
      lastMonth: 0,
      ongoing: 0,
      finished: 0,
      totalAmount: 0,
      lastMonthAmount: 0,
      ongoingAmount: 0,
      finishedAmount: 0
    },
    violations: { total: 0, paid: 0, unpaid: 0, totalAmount: 0, paidAmount: 0, unpaidAmount: 0 },
    vehicles: { total: 0, available: 0, inRent: 0, unavailable: 0, inMaintenance: 0 },
    customers: {
      total: 0,
      turkishCount: 0,
      foreignCount: 0,
      companyCount: 0,
      active: 0,
      inactive: 0
    },
    payments: {
      total: 0,
      totalPaid: 0,
      totalRefund: 0,
      cashRevenue: 0,
      cardRevenue: 0,
      bankTransferRevenue: 0,
      totalAmount: 0,
      totalPaidAmount: 0,
      totalRefundAmount: 0,
      cashAmount: 0,
      cardAmount: 0,
      bankTransferAmount: 0
    }
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Helper function to build API params
  const buildApiParams = (): StatsApiParams => {
    const params: StatsApiParams = {};

    if (dateFilter) {
      params.dateFilter = dateFilter;
    }

    if (customerId) {
      params.customerId = customerId;
    }

    if (reservationId) {
      params.reservationId = reservationId;
    }

    return params;
  };

  useEffect(() => {
    if (!enabled) return;

    const fetchStats = async () => {
      try {
        setLoading(true);
        setError(null);

        const apiParams = buildApiParams();

        // Fetch all stats in parallel using new APIs
        const [
          reservationsStats,
          maintenanceStats,
          violationsStats,
          vehiclesStats,
          customersStats,
          paymentStats
        ] = await Promise.all([
          getReservationsStats(apiParams),
          getMaintenanceStats(apiParams),
          getViolationStats(apiParams),
          getVehiclesStats(apiParams),
          getCustomersStats(apiParams),
          paymentApi.getPaymentsStats(apiParams)
        ]);

        setStats({
          reservations: reservationsStats,
          maintenance: maintenanceStats,
          violations: violationsStats,
          vehicles: vehiclesStats,
          customers: customersStats,
          payments: paymentStats
        });
      } catch (err) {
        console.error('Failed to fetch stats:', err);
        setError('Failed to fetch statistics');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [customerId, reservationId, dateFilter, enabled]);

  const refetch = async () => {
    if (!enabled) return;

    try {
      setLoading(true);
      setError(null);

      const apiParams = buildApiParams();

      // Fetch all stats in parallel using new APIs
      const [
        reservationsStats,
        maintenanceStats,
        violationsStats,
        vehiclesStats,
        customersStats,
        paymentStats
      ] = await Promise.all([
        getReservationsStats(apiParams),
        getMaintenanceStats(apiParams),
        getViolationStats(apiParams),
        getVehiclesStats(apiParams),
        getCustomersStats(apiParams),
        paymentApi.getPaymentsStats(apiParams)
      ]);

      setStats({
        reservations: reservationsStats,
        maintenance: maintenanceStats,
        violations: violationsStats,
        vehicles: vehiclesStats,
        customers: customersStats,
        payments: paymentStats
      });
    } catch (err) {
      console.error('Failed to fetch stats:', err);
      setError('Failed to fetch statistics');
    } finally {
      setLoading(false);
    }
  };

  return {
    stats,
    loading,
    error,
    refetch
  };
};
