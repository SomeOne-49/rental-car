import React, { useRef } from 'react';
import { ReservationDetails } from '@/api/reservations';
import { RentalInfoBlock } from './blocks';

export interface AddReservationPageProps {
  reservation: ReservationDetails;
  isEditMode?: boolean;
  openAddCustomerModal: () => void;
}

const AddReservationPage = ({
  reservation,
  isEditMode = false,
  openAddCustomerModal
}: AddReservationPageProps) => {
  const rentalInfoRef = useRef<HTMLDivElement>(null);

  return (
    <div className="grid gap-5 lg:gap-7.5 xl:w-[60rem] mx-auto">
      <div ref={rentalInfoRef}>
        <RentalInfoBlock
          reservation={reservation}
          isEditMode={isEditMode}
          openAddCustomerModal={openAddCustomerModal}
        />
      </div>
    </div>
  );
};

export { AddReservationPage };
