import React from 'react';
import { ReservationDetails } from '@/api/reservations';
import { CustomerDetails } from '@/api/customers';
import { VehicleDTO } from '@/api/cars';
import ReservationDaysInfo from '@/components/blocks/reservation-details/ReservationDaysInfo';
import ReservationVehicleInfo from '@/components/blocks/reservation-details/ReservationVehicleInfo';
import ReservationCustomerInfo from '@/components/blocks/reservation-details/ReservationCustomerInfo';

interface ReservationCustomerDetailProps {
  reservation: ReservationDetails;
  customer: CustomerDetails;
  vehicle: VehicleDTO;
}

const ReservationCustomerDetail: React.FC<ReservationCustomerDetailProps> = ({
  reservation,
  customer,
  vehicle
}) => {
  return (
    <div className="grid grid-cols-3 gap-3">
      {/* Left Section - Days & Invoices */}
      <ReservationDaysInfo reservation={reservation} showInvoice showRemainingDays />

      {/* Middle Section - Vehicle */}
      <ReservationVehicleInfo
        vehicle={vehicle}
        typeOfRent={reservation.typeOfRent}
        dailyRate={reservation.dailyRate}
      />

      {/* Right Section - Customer Details */}
      <ReservationCustomerInfo customer={customer} />
    </div>
  );
};

export default ReservationCustomerDetail;
