import { getReservationsBy, ReservationDetails } from '@/api/reservations';
import ReservationCard from '@/components/blocks/reservation-view/ReservationCard';
import { useCallback, useEffect, useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { Link } from 'react-router';

const CustomerReservations = ({ id, name }: { id: string; name: string }) => {
  const intl = useIntl();
  const [reservations, setReservations] = useState<ReservationDetails[]>([]);
  const [loading, setLoading] = useState(true);

  // Create refetch function
  const fetchReservations = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getReservationsBy({ pageIndex: 0, pageSize: 100 }, id);
      setReservations(res.data);
    } catch (error) {
      console.error('Failed to fetch reservations:', error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchReservations();
  }, [fetchReservations]);

  if (loading) {
    return (
      <div className="card">
        <div className="card-body flex items-center justify-center h-64">
          <div className="text-gray-500">Loading reservations...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="card-header flex justify-between items-center gap-4">
        <div>
          <h4 className="font-semibold text-xl">
            {intl.formatMessage({
              id: 'CUSTOMER.CARD_STATS.RESERVATIONS_TITLE',
              defaultMessage: 'Customer Reservations'
            })}
          </h4>
          <span className="text-gray-400 text-sm">
            <FormattedMessage
              id="CUSTOMER.RESERVATIONS_COUNT"
              defaultMessage="{name} has {count, plural, one {# reservation} other {# reservations}}"
              values={{ count: reservations.length, name }}
            />
          </span>
        </div>
        <Link
          to={`/reservations/add-reservation?customerId=${id}&customerName=${encodeURIComponent(name)}`}
          className="flex gap-3 items-center btn bg-indigo-600 text-white"
        >
          <span>
            {intl.formatMessage({
              id: 'RESERVATION.ADD_RESERVATION',
              defaultMessage: 'Add Reservation'
            })}
          </span>
        </Link>
      </div>

      <div className="card-body">
        {reservations.length === 0 ? (
          <div className="flex items-center justify-center h-32">
            <div className="text-gray-500 text-center">
              <p>
                {intl.formatMessage({
                  id: 'CUSTOMER.RESERVATIONS.NO_RESERVATIONS',
                  defaultMessage: 'No reservations found for this customer.'
                })}
              </p>
            </div>
          </div>
        ) : (
          <div className="grid xl:grid-cols-2 max-h-[500px] overflow-auto gap-5">
            {reservations.map((reservation) => (
              <ReservationCard
                key={reservation.id}
                reservation={reservation}
                refetchReservations={fetchReservations}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export { CustomerReservations };
