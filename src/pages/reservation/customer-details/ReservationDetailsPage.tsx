import { CustomerDetails, getCustomerDetails } from '@/api/customers';
import { getReservationDetails, ReservationDetails } from '@/api/reservations';
import { Container } from '@/components';
import { PaymentDataGrid } from '@/components/payments';
import TripList from '@/components/blocks/TripList';
import VehicleScratchesDisplay from '@/components/blocks/VehicleScratchesDisplay';
import FileList from '@/components/FileList';
import { CarPlate } from '@/pages/dashboards/blocks/CarPlate';
import { MaintenanceViolationTable } from '@/components/blocks/maintenance-and-violations';
import { useAppRouting } from '@/routing/useAppRouting';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { useParams } from 'react-router';
import AdditionalFeatures from './blocks/AdditionalFeatures';
import PayAndDayDetails from './blocks/PayAndDayDetails';
import ReservationCustomerDetail from './blocks/ReservationCustomerDetail';
import Toolbar from './blocks/Toolbar';
import { getVehicleDetails, VehicleDTO } from '@/api/cars';
import ReservationMetrics from './blocks/ReservationMetrics';

const ReservationDetailsPage = () => {
  const intl = useIntl();
  const { id } = useParams();
  const navigate = useAppRouting();
  const [reservation, setReservation] = useState<ReservationDetails | null>(null);
  const [customer, setCustomer] = useState<CustomerDetails | null>(null);
  const [tableRefreshKey, setTableRefreshKey] = useState(0);
  const [vehicle, setVehicle] = useState<VehicleDTO | null>();

  const refetchReservation = useCallback(() => {
    if (!id) return;
    getReservationDetails(id)
      .then((data) => {
        setReservation(data);
        // Fetch customer details if we have customer ID
        if (data.customerId) {
          getCustomerDetails(data.customerId)
            .then(setCustomer)
            .catch(() => {
              // Customer fetch failed, but we can still show reservation details
              console.warn('Failed to fetch customer details');
            });
        }
      })
      .catch(() => {
        navigate('/error/404');
      });
  }, [id, navigate]);

  useEffect(() => {
    refetchReservation();
  }, [refetchReservation]);

  useEffect(() => {
    (async () => {
      try {
        if (reservation?.vehicleId) {
          const res = await getVehicleDetails(reservation?.vehicleId);
          setVehicle(res);
        }
      } catch (err) {
        console.error(err);
      }
    })();
  }, [reservation?.vehicleId]);

  const files = useMemo(() => {
    if (!reservation) return [];

    return [
      {
        name: intl.formatMessage({ id: 'RESERVATIONS.DOCUMENTS.IMAGE_AT_PICKUP' }),
        url: reservation.imageAtPickup ?? undefined
      },
      {
        name: intl.formatMessage({ id: 'RESERVATIONS.DOCUMENTS.VIDEO_AT_PICKUP' }),
        url: reservation.videoAtPickup ?? undefined
      },
      {
        name: intl.formatMessage({ id: 'RESERVATIONS.DOCUMENTS.IMAGE_AT_DROPOFF' }),
        url: reservation.imageAtDropOff ?? undefined
      },
      {
        name: intl.formatMessage({ id: 'RESERVATIONS.DOCUMENTS.VIDEO_AT_DROPOFF' }),
        url: reservation.videoAtDropOff ?? undefined
      }
    ];
  }, [reservation, intl]);

  if (!id) {
    navigate('/error/404');
    return null;
  }

  if (!reservation) {
    return null;
  }

  return (
    <Container className="mb-10 flex flex-col gap-6">
      <Toolbar
        reservation={reservation}
        customer={customer}
        onMaintenanceSuccess={() => setTableRefreshKey((prevKey) => prevKey + 1)}
        onViolationSuccess={() => setTableRefreshKey((prevKey) => prevKey + 1)}
        onReservationUpdate={refetchReservation}
      />
      <ReservationCustomerDetail reservation={reservation} customer={customer} />
      <ReservationMetrics reservation={reservation} />
      <div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="card p-4 col-span-1">
            <div className="flex justify-between">
              {/* Car Plate */}
              <div className="flex items-center justify-center mb-4">
                <CarPlate plate={reservation?.vehiclePlate || 'NA'} />
              </div>

              {/* Device Section */}
              <div className="flex items-center space-x-2">
                <div className="bg-blue-100 p-4 rounded-full"></div>
                <div>
                  <span className="text-lg font-medium">{vehicle?.deviceIdent || 'NA'}</span>
                  <p className="text-sm text-gray-500">
                    <FormattedMessage id="VEHICLE.DETAILS.DEVICE" />
                  </p>
                </div>
              </div>
            </div>
            {/* Image Section - Vehicle Scratches Display */}
            {reservation?.vehicleId && (
              <VehicleScratchesDisplay id={reservation.vehicleId} context="vehicle" />
            )}
          </div>
          <div className="card p-6 col-span-2">
            <div className="border border-dashed border-gray-300 rounded-lg p-4">
              <h2 className="font-semibold mb-4 text-dark dark:text-white/70">
                <FormattedMessage id="RESERVATION.ADDITIONAL_FEATURES.TITLE" />
              </h2>
              <AdditionalFeatures reservation={reservation} />
            </div>
            <PayAndDayDetails reservation={reservation} />
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div>
          <h2 className="text-xl font-semibold mb-4 ps-4">
            <FormattedMessage id="VEHICLE.DETAILS.DOCUMENTS" />
          </h2>
          <FileList files={files} />
        </div>
        <div className="col-span-2 p-4 pb-12 card hover:shadow-md">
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
      {/* MaintenanceViolationTable */}
      <div className="w-full mt-6  max-w-[95vw] overflow-hidden">
        {reservation && (
          <MaintenanceViolationTable
            tableRefreshKey={tableRefreshKey}
            id={reservation?.id}
            context="reservation"
          />
        )}
      </div>
      <TripList
        vehicleId={reservation?.vehicleId}
        startDate={new Date(reservation.pickUpDate)}
        endDate={new Date(reservation.dropOffDate)}
        time={reservation.pickUpTime}
      />
    </Container>
  );
};

export default ReservationDetailsPage;
