import { paymentApi } from '@/api';
import { Invoice, invoiceApi } from '@/api/invoices';
import { ReservationDetails } from '@/api/reservations';
import { useEffect, useState } from 'react';
import { FormattedMessage } from 'react-intl';

const ReservationDaysInfo = ({
  reservation,
  cols,
  showRemainingDays,
  showInvoice
}: {
  reservation: ReservationDetails;
  cols?: string;
  showRemainingDays?: boolean;
  showInvoice?: boolean;
}) => {
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [paidAmount, setPaidAmount] = useState(0);

  useEffect(() => {
    const fetchInvoiceAndPayments = async () => {
      if (reservation.id) {
        try {
          const invoiceData = await invoiceApi.getInvoiceByReservationId(reservation.id);
          setInvoice(invoiceData);

          if (invoiceData) {
            const paymentsResponse = await paymentApi.getPayments({
              reservationId: reservation.id
            });
            const payments = paymentsResponse?.content || [];
            const totalPaid = payments.reduce((sum, payment) => sum + payment.amount, 0);
            setPaidAmount(totalPaid);
          }
        } catch (error) {
          console.error('Failed to fetch invoice/payment data:', error);
        }
      }
    };

    fetchInvoiceAndPayments();
  }, [reservation.id]);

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

  const formatPrice = (amount: number | null | undefined) => {
    if (!amount) return '$0.00';
    return `$${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };
  const calculateRemainingDays = () => {
    if (!reservation.dropOffDate) return 0;
    const today = new Date();
    const dropOff = new Date(reservation.dropOffDate);
    const remainingTime = dropOff.getTime() - today.getTime();
    const remainingDays = Math.ceil(remainingTime / (1000 * 60 * 60 * 24));
    return remainingDays > 0 ? remainingDays : 0;
  };

  const remainingAmount = invoice ? invoice.totalAmount - paidAmount : 0;
  return (
    <div className={`grid ${cols ? cols : 'grid-cols-2'} gap-3`}>
      {/* Days Section */}
      {/* Number of Rental Days */}
      <div className="card border-dashed border-gray-500 p-4 min-min-h-[120px] h-full h-full justify-around">
        <div className="text-2xl font-bold text-gray-900">
          {reservation.numberOfDays || 30} <FormattedMessage id="RESERVATION.CUSTOMER_DETAIL.DAY" />
        </div>
        <div className="text-sm text-gray-500 mt-1">
          <FormattedMessage id="RESERVATION.CUSTOMER_DETAIL.NUMBER_OF_RENTAL_DAYS" />
        </div>
      </div>

      {/* Remaining For Delivery */}
      {showRemainingDays && (
        <div className="card border-dashed border-gray-500 p-4 min-h-[120px] h-full justify-around">
          <div className="text-2xl font-bold text-gray-900">
            {calculateRemainingDays()} <FormattedMessage id="RESERVATION.CUSTOMER_DETAIL.DAY" />
          </div>
          <div className="text-sm text-green-500 mt-1">
            <FormattedMessage id="RESERVATION.CUSTOMER_DETAIL.REMAINING_FOR_DELIVERY" />
          </div>
        </div>
      )}

      {/* Dates Section */}
      {/* Pick Up */}
      <div className="card border-dashed border-gray-500 p-4 min-h-[120px] h-full justify-around self-center">
        <div className="text-xs text-gray-500 mb-1">{reservation.pickUpFullAddress}</div>
        <div className="text-2xl font-bold text-gray-900">{formatDate(reservation.pickUpDate)}</div>
        <div className="text-sm text-gray-600">{reservation.pickUpTime || '23:15'}</div>
        <div className="text-xs text-blue-500 mt-1">
          <FormattedMessage id="RESERVATION.CUSTOMER_DETAIL.PICK_UP" />
        </div>
      </div>
      {/* Drop Off */}
      <div className="card border-dashed border-gray-500 p-4 min-h-[120px] h-full justify-around self-center">
        <div className="text-xs text-gray-500 mb-1">{reservation.dropOffFullAddress}</div>
        <div className="text-2xl font-bold text-gray-900">
          {formatDate(reservation.dropOffDate)}
        </div>
        <div className="text-sm text-gray-600">{reservation.dropOffTime || '23:15'}</div>
        <div className="text-xs text-blue-500 mt-1">
          <FormattedMessage id="RESERVATION.CUSTOMER_DETAIL.DROP_OFF" />
        </div>
      </div>

      {/* Invoice Section */}
      {showInvoice && (
        <div className="card border-dashed border-gray-500 p-4 min-h-[120px] h-full justify-around col-span-2 self-end">
          <div className="text-xs text-gray-500 mb-2">
            <FormattedMessage id="RESERVATION.CUSTOMER_DETAIL.INVOICE" />
          </div>
          <div className="flex gap-6 flex-1">
            <div className="flex-1 text-center flex flex-col justify-around">
              <div className="text-xl font-bold text-gray-900">
                {formatPrice(invoice?.totalAmount)}
              </div>
              <div className="text-xs text-gray-500">
                <FormattedMessage id="RESERVATION.CUSTOMER_DETAIL.TOTAL" />
              </div>
            </div>
            <div className="flex-1 text-center flex flex-col justify-around">
              <div className="text-xl font-bold">{formatPrice(paidAmount)}</div>
              <div className="text-xs text-green-500">
                <FormattedMessage id="RESERVATION.CUSTOMER_DETAIL.PAID" />
              </div>
            </div>
            <div className="flex-1 text-center flex flex-col justify-around">
              <div className="text-xl font-bold">{formatPrice(remainingAmount)}</div>
              <div className="text-xs text-red-500">
                <FormattedMessage id="RESERVATION.CUSTOMER_DETAIL.REMAINING" />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default ReservationDaysInfo;
