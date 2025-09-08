import { ReservationDetails } from '@/api/reservations';
import { useMemo } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';

const PayAndDayDetails = ({ reservation }: { reservation: ReservationDetails }) => {
  const intl = useIntl();

  // collect day details
  const dayDetails = useMemo(() => {
    if (!reservation) return null;

    const currentDate = new Date();
    const pickupDate = new Date(reservation.pickUpDate);

    // Basic Period
    const basicPeriod = reservation.numberOfDays;

    // Used Period
    let usedPeriod = 0;
    if (currentDate >= pickupDate) {
      const usedDays = Math.floor(
        (currentDate.getTime() - pickupDate.getTime()) / (1000 * 60 * 60 * 24)
      );
      usedPeriod = Math.min(usedDays, basicPeriod);
    }

    // Remaining Period
    const remainingPeriod = Math.max(0, basicPeriod - usedPeriod);

    return {
      basicPeriod,
      usedPeriod,
      remainingPeriod
    };
  }, [reservation]);

  // collect payment details
  const payDetails = useMemo(() => {
    if (!reservation) return null;

    const items: {
      name: string;
      amount: number;
      price: number;
      isDailyPrice?: boolean;
    }[] = [];

    // Daily Rate
    items.push({
      name: intl.formatMessage({ id: 'RESERVATION.PAY_DETAILS.DAILY_PRICE' }),
      amount: reservation.numberOfDays,
      price: reservation.dailyRate
    });

    // Additional Services
    const additionalServices = reservation.reservationItems || [];

    additionalServices
      .filter((service) => service.additionalServiceType !== 'vehicle_rental')
      .forEach((service) => {
        items.push({
          name: service.name,
          amount: service.quantity,
          price: service.price,
          isDailyPrice: service.additionalService?.isDailyPrice
        });
      });

    // Discount
    if (reservation.discount) {
      items.push({
        name: intl.formatMessage({ id: 'RESERVATION.PAY_DETAILS.DISCOUNT' }),
        amount: 1,
        price: -reservation.discount
      });
    }

    // Fuel Price
    if (reservation.fuelPrice) {
      items.push({
        name: intl.formatMessage({ id: 'RESERVATION.PAY_DETAILS.FUEL_PRICE' }),
        amount: 1,
        price: reservation.fuelPrice
      });
    }

    // HGS Fees
    if (reservation.hgsFees) {
      items.push({
        name: intl.formatMessage({ id: 'RESERVATION.PAY_DETAILS.HGS_FEES' }),
        amount: 1,
        price: reservation.hgsFees
      });
    }

    // Additional Mileage Price
    if (reservation.additionalMileagePrice) {
      items.push({
        name: intl.formatMessage({ id: 'RESERVATION.PAY_DETAILS.ADDITIONAL_MILEAGE' }),
        amount: 1,
        price: reservation.additionalMileagePrice
      });
    }

    return {
      items,
      total: reservation.totalAmount
    };
  }, [reservation, intl]);

  if (!reservation || !dayDetails || !payDetails) {
    return null;
  }

  return (
    <div className="mt-5 grid xl:grid-cols-2 gap-5">
      {/* Pay Details */}
      <div className="border border-dashed border-gray-300 rounded-lg p-4">
        <div className="flex justify-between items-center mb-4">
          <h2 className="font-semibold text-dark dark:text-white/70">
            <FormattedMessage id="RESERVATION.PAY_DETAILS.TITLE" />
          </h2>
        </div>
        <div className="space-y-3">
          {payDetails.items.map((item, index) => (
            <div key={index} className="flex justify-between items-center">
              <span className="">{item.name}</span>
              <span className="font-medium">
                {(() => {
                  const price = item.price;
                  const amount = item.amount;
                  const days = reservation.numberOfDays;
                  let formula = '';
                  let total = 0;

                  if (item?.isDailyPrice && amount > 1 && days > 1) {
                    total = price * amount * days;
                    formula = `($${price.toFixed(2)} × ${amount}) × ${days} = $${total.toFixed(2)}`;
                  } else if (amount > 1) {
                    total = price * amount;
                    formula = `$${price.toFixed(2)} × ${amount} = $${total.toFixed(2)}`;
                  } else if (item.isDailyPrice && days > 1) {
                    total = price * days;
                    formula = `$${price.toFixed(2)} × ${days} = $${total.toFixed(2)}`;
                  } else {
                    total = price * amount;
                    formula = `$${total.toFixed(2)}`;
                  }

                  return formula;
                })()}
              </span>
            </div>
          ))}
          <div className="border-t pt-3 mt-3">
            <div className="flex justify-between items-center">
              <span className="text-indigo-600 font-semibold text-lg">
                <FormattedMessage id="RESERVATION.PAY_DETAILS.TOTAL" />
              </span>
              <span className="font-bold text-indigo-600 text-lg">
                ${payDetails.total.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Day Details */}
      <div className="border border-dashed border-gray-300 rounded-lg p-4">
        <h2 className="font-semibold mb-4 text-dark dark:text-white/70">
          <FormattedMessage id="RESERVATION.DAY_DETAILS.TITLE" />
        </h2>
        <div className="flex flex-col items-center space-y-2">
          {/* Basic Period */}
          <div className="flex justify-between items-center w-full">
            <span className="text-gray-600">
              <FormattedMessage id="RESERVATION.DAY_DETAILS.BASIC_PERIOD" />
            </span>
            <span className="font-bold text-lg">
              {dayDetails.basicPeriod} <FormattedMessage id="COMMON.DAY" />
            </span>
          </div>

          {/* Used Period with Minus Sign */}
          <div className="flex justify-between items-center w-full">
            <span className="text-gray-600">
              <FormattedMessage id="RESERVATION.DAY_DETAILS.USED_PERIOD" />
            </span>
            <span className="font-bold text-lg flex items-center">
              {dayDetails.usedPeriod} <FormattedMessage id="COMMON.DAY" />
            </span>
          </div>

          {/* Divider Line */}
          <div className="w-full border-t-2 border-gray-400 my-2"></div>

          {/* Remaining Period (Result) */}
          <div className="flex justify-between items-center w-full">
            <span className="text-indigo-600 font-semibold">
              <FormattedMessage id="RESERVATION.DAY_DETAILS.REMAINING_PERIOD" />
            </span>
            <span className="font-bold text-lg text-indigo-600">
              {dayDetails.remainingPeriod} <FormattedMessage id="COMMON.DAY" />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PayAndDayDetails;
