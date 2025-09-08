import { ReservationDetails } from '@/api/reservations';
import { PaymentDataGrid } from '@/components/payments';
import React, { useRef } from 'react';
import { FormattedMessage } from 'react-intl';
import { RentalInfoBlock } from './blocks';
import { CarScratches } from './blocks/CarScratches';

export interface HandOverPageProps {
  reservation?: ReservationDetails | undefined;
}

export interface AddReservationPageProps {
  reservation?: ReservationDetails | undefined;
  isPickupFlow?: boolean;
  isDropoffFlow?: boolean;
}

const HandOverPage = ({ reservation }: HandOverPageProps) => {
  const rentalInfoRef = useRef<HTMLDivElement>(null);

  // Determine if this is pickup or dropoff based on fuelStatusAtPickup
  const isPickupDone = reservation?.fuelStatusAtPickup != null;
  const isDropoffFlow = isPickupDone;

  return (
    <div className="grid gap-5 lg:gap-7.5 xl:w-[60rem] mx-auto">
      <div ref={rentalInfoRef} className="flex flex-col gap-5">
        <RentalInfoBlock
          reservation={reservation}
          isPickupFlow={!isDropoffFlow}
          isDropoffFlow={isDropoffFlow}
        />

        <CarScratches
          vehicleId={reservation?.vehicleId || ''}
          reservationId={reservation?.id || ''}
        />

        {/* Payment Management Section */}
        {reservation?.id && (
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">
                <FormattedMessage id="RESERVATION.PAYMENTS.TITLE" defaultMessage="Payments" />
              </h3>
            </div>
            <div className="card-body">
              <PaymentDataGrid
                mode="reservation"
                reservationId={reservation.id}
                customerId={reservation.customerId}
                customerFullName={reservation.customerFullName || ''}
                pickUpUserId={reservation.pickUpUserId}
                dropOffUserId={reservation.dropOffUserId}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export { HandOverPage };
