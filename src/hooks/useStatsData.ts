import { useEffect, useState } from 'react';
import { getReservationsBy } from '@/api/reservations';
import { getMaintenance } from '@/api/maintenance';
import { getViolations } from '@/api/cars';
import { StatsData } from '@/pages/customer/customer-details/blocks/CustomerStatsCards';

interface UseStatsDataOptions {
  customerId?: string;
  enabled?: boolean;
}

export const useStatsData = (options: UseStatsDataOptions = {}) => {
  const { customerId, enabled = true } = options;
  const [stats, setStats] = useState<StatsData>({
    reservations: { total: 0, todayCount: 0, unpaidAmount: 0, paidAmount: 0 },
    maintenance: { total: 0, todayCount: 0, unpaidAmount: 0, paidAmount: 0 },
    violations: { total: 0, todayCount: 0, unpaidAmount: 0, paidAmount: 0 }
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) return;

    const fetchStats = async () => {
      try {
        setLoading(true);
        setError(null);
        const today = new Date().toISOString().split('T')[0];

        // Fetch reservations
        const reservationsData = customerId
          ? await getReservationsBy({ pageIndex: 0, pageSize: 100 }, customerId)
          : await getReservationsBy({ pageIndex: 0, pageSize: 100 });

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
        const maintenanceFilters = customerId ? [{ id: 'customerId', value: customerId }] : [];

        const maintenanceData = await getMaintenance(
          {
            pageIndex: 0,
            pageSize: 100,
            filters: maintenanceFilters
          },
          customerId ? 'customer' : 'vehicle'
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
        const violationFilters = customerId ? [{ id: 'customerId', value: customerId }] : [];

        const violationsData = await getViolations(
          {
            pageIndex: 0,
            pageSize: 100,
            filters: violationFilters
          },
          customerId ? 'customer' : 'vehicle'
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
      } catch (err) {
        console.error('Failed to fetch stats:', err);
        setError('Failed to fetch statistics');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [customerId, enabled]);

  const refetch = () => {
    if (enabled) {
      setLoading(true);
      const fetchStats = async () => {
        // Same logic as above - could extract to separate function
        try {
          const today = new Date().toISOString().split('T')[0];

          const reservationsData = customerId
            ? await getReservationsBy({ pageIndex: 0, pageSize: 100 }, customerId)
            : await getReservationsBy({ pageIndex: 0, pageSize: 100 });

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

          const maintenanceFilters = customerId ? [{ id: 'customerId', value: customerId }] : [];

          const maintenanceData = await getMaintenance(
            {
              pageIndex: 0,
              pageSize: 100,
              filters: maintenanceFilters
            },
            customerId ? 'customer' : 'vehicle'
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

          const violationFilters = customerId ? [{ id: 'customerId', value: customerId }] : [];

          const violationsData = await getViolations(
            {
              pageIndex: 0,
              pageSize: 100,
              filters: violationFilters
            },
            customerId ? 'customer' : 'vehicle'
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
        } catch (err) {
          console.error('Failed to fetch stats:', err);
          setError('Failed to fetch statistics');
        } finally {
          setLoading(false);
        }
      };
      fetchStats();
    }
  };

  return {
    stats,
    loading,
    error,
    refetch
  };
};
