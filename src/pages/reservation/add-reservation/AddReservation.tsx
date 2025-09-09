import { ResponseModel } from '@/api';
import { useCurrentUser } from '@/api/hooks/userHooks';
import {
  createReservation,
  getReservationDetails,
  ReservationDetails,
  ReservationRequest,
  ReservationRequestItem,
  ReservationTypeOfRent,
  updateReservation
} from '@/api/reservations';
import { Container } from '@/components/container';
import { PageNavbar } from '@/pages/account';
import { Toolbar, ToolbarActions, ToolbarHeading, ToolbarPageTitle } from '@/partials/toolbar';
import { useAppRouting } from '@/routing/useAppRouting';
import axios, { AxiosError } from 'axios';
import { Form, Formik } from 'formik';
import { useSnackbar } from 'notistack';
import { useEffect, useMemo, useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { useParams, useSearchParams } from 'react-router';
import * as Yup from 'yup';
import { AddReservationPage } from '.';
import { MaintenanceDTO, ViolationDTO } from '@/api/cars';
import { SearchCustomerModal } from './blocks/SearchCustomerModal';

interface AddReservationForm {
  // Original fields
  id?: string;
  customerId?: string;
  customerFullName?: string;
  initialCustomer?: {
    id: string;
    name: string;
  };
  vehicleId?: string;
  vehiclePlate?: string;
  pickUpDate?: string;
  pickUpTime?: string;
  dropOffDate?: string;
  dropOffTime?: string;
  typeOfRent?: ReservationTypeOfRent;
  numberOfDays?: number;
  pickUpFullAddress?: string;
  dropOffFullAddress?: string;
  pickUpUserId?: string;
  dropOffUserId?: string;
  dailyRate?: number;
  discount?: number;
  selectedInsurance?: string;
  additionalMileageRate?: number;
  dailyAllowedMileage?: number;
  totalAllowedMileage?: number;
  reservationItems?: ReservationRequestItem[];

  // HandOver fields - Pickup
  mileageAtPickup?: string;
  fuelStatusAtPickup?: string;
  passportValidity?: boolean;
  licenceValidity?: boolean;
  fillInContractDetails?: boolean;
  receivingRentalAmount?: boolean;
  deliveryOfContractToClient?: boolean;
  availabilityOfADriver?: boolean;

  // HandOver fields - Dropoff
  mileageAtDropOff?: string;
  fuelStatusAtDropOff?: string;
  fuelPrice?: string;
  hgsFees?: string;
  additionalMileageAtDropOff?: string;
  additionalMileagePrice?: string;
  selectedViolations?: ViolationDTO[];
  selectedMaintenances?: MaintenanceDTO[];
}

const reservationPropsToReservationDetails = (props: AddReservationForm): ReservationRequest => ({
  // Original fields
  id: props.id || '',
  status: 'UNCONFIRMED',
  typeOfRent: props.typeOfRent || 'DAILY',
  pickUpDate: props.pickUpDate || '',
  pickUpTime: props.pickUpTime || '',
  pickUpUserId: props.pickUpUserId || '',
  dropOffDate: props.dropOffDate || '',
  dropOffTime: props.dropOffTime || '',
  dropOffUserId: props.dropOffUserId || '',
  pickUpFullAddress: props.pickUpFullAddress || null,
  dropOffFullAddress: props.dropOffFullAddress || null,
  customerId: props.customerId || '',
  customerFullName: props.customerFullName || null,
  virtualInsurance: null,
  vehicleId: props.vehicleId || '',
  vehiclePlate: props.vehiclePlate || '',
  dailyRate: props.dailyRate || 0,
  discount: props.discount || 0,
  numberOfDays: props.numberOfDays || 1,
  totalAmount: 0,
  additionalMileageRate: props.additionalMileageRate || 0,
  dailyAllowedMileage: props.dailyAllowedMileage || 0,
  totalAllowedMileage: props.totalAllowedMileage || 0,
  reservationItems: props.reservationItems || [],

  // HandOver fields - Pickup
  mileageAtPickup: props.mileageAtPickup ? parseInt(props.mileageAtPickup) : null,
  fuelStatusAtPickup: props.fuelStatusAtPickup ? parseInt(props.fuelStatusAtPickup) : null,
  passportValidity: props.passportValidity || null,
  licenceValidity: props.licenceValidity || null,
  fillInContractDetails: props.fillInContractDetails || null,
  receivingRentalAmount: props.receivingRentalAmount || null,
  deliveryOfContractToClient: props.deliveryOfContractToClient || null,
  availabilityOfADriver: props.availabilityOfADriver || null,

  // HandOver fields - Dropoff
  mileageAtDropOff: props.mileageAtDropOff ? parseInt(props.mileageAtDropOff) : null,
  fuelStatusAtDropOff: props.fuelStatusAtDropOff ? parseInt(props.fuelStatusAtDropOff) : null,
  fuelPrice: props.fuelPrice ? parseFloat(props.fuelPrice) : null,
  hgsFees: props.hgsFees ? parseFloat(props.hgsFees) : null,
  additionalMileageAtDropOff: props.additionalMileageAtDropOff
    ? parseInt(props.additionalMileageAtDropOff)
    : null,
  additionalMileagePrice: props.additionalMileagePrice
    ? parseFloat(props.additionalMileagePrice)
    : null
});

const convertToReservationItemFields = (
  selectedViolations: ViolationDTO[] = [],
  selectedMaintenances: MaintenanceDTO[] = []
): Record<string, string> => {
  const fields: Record<string, string> = {};
  let index = 0;

  selectedViolations.forEach((violation) => {
    fields[`reservationItems[${index}].name`] = violation.typeTitle;
    fields[`reservationItems[${index}].type`] = violation.type;
    fields[`reservationItems[${index}].price`] = violation.amount.toString();
    index++;
  });

  selectedMaintenances.forEach((maintenance) => {
    fields[`reservationItems[${index}].name`] = maintenance.typeTitle;
    fields[`reservationItems[${index}].type`] = maintenance.type;
    fields[`reservationItems[${index}].price`] = maintenance.amount.toString();
    index++;
  });

  return fields;
};

const AddReservation = () => {
  const intl = useIntl();
  const { id } = useParams();
  const navigate = useAppRouting();
  const [reservation, setReservation] = useState<ReservationDetails>({} as ReservationDetails);
  const { enqueueSnackbar } = useSnackbar();
  const [openAddCustomerModal, setOpenAddCustomerModal] = useState(false);
  const [searchParams] = useSearchParams();
  const customerId = searchParams.get('customerId');
  const customerName = searchParams.get('customerName');
  const reservationType = searchParams.get('typeOfRent') as ReservationTypeOfRent;
  const vehicleId = searchParams.get('vehicleId');
  const pickupDate = searchParams.get('pickupDate');
  const dropoffDate = searchParams.get('dropoffDate');
  const pickupUser = searchParams.get('pickUpUserId');
  const dropoffUser = searchParams.get('dropOffUserId');
  const [createdCustomer, setCreatedCustomer] = useState<{ id: string; name: string } | undefined>({
    id: customerId || '',
    name: customerName || ''
  });
  const { data: currentUser } = useCurrentUser();

  // Validation schema
  // Base validation schema for both add and edi
  const baseValidationSchema = useMemo(
    () =>
      Yup.object({
        customerId: Yup.string().required(
          intl.formatMessage({ id: 'RESERVATION.VALIDATION.CUSTOMER_REQUIRED' })
        ),
        vehicleId: Yup.string().required(
          intl.formatMessage({ id: 'RESERVATION.VALIDATION.VEHICLE_REQUIRED' })
        ),
        pickUpDate: Yup.date().required(
          intl.formatMessage({ id: 'RESERVATION.VALIDATION.PICKUP_DATE_REQUIRED' })
        ),
        pickUpTime: Yup.string().required(
          intl.formatMessage({ id: 'RESERVATION.VALIDATION.PICKUP_TIME_REQUIRED' })
        ),
        dropOffDate: Yup.date().required(
          intl.formatMessage({ id: 'RESERVATION.VALIDATION.DROPOFF_DATE_REQUIRED' })
        ),
        dropOffTime: Yup.string().required(
          intl.formatMessage({ id: 'RESERVATION.VALIDATION.DROPOFF_TIME_REQUIRED' })
        )
      }),
    [intl]
  );

  // Additional validation schema for edit mode (HandOver fields)
  const editModeValidationSchema = useMemo(
    () =>
      Yup.object({
        // Pickup validation fields
        mileageAtPickup: Yup.string().when('$isEditMode', {
          is: true,
          then: (schema) => schema.notRequired(),
          otherwise: (schema) => schema.notRequired()
        }),
        fuelStatusAtPickup: Yup.string().when('$isEditMode', {
          is: true,
          then: (schema) => schema.notRequired(),
          otherwise: (schema) => schema.notRequired()
        }),
        passportValidity: Yup.boolean().when('$isEditMode', {
          is: true,
          then: (schema) => schema.notRequired(),
          otherwise: (schema) => schema.notRequired()
        }),
        licenceValidity: Yup.boolean().when('$isEditMode', {
          is: true,
          then: (schema) => schema.notRequired(),
          otherwise: (schema) => schema.notRequired()
        }),
        fillInContractDetails: Yup.boolean().when('$isEditMode', {
          is: true,
          then: (schema) => schema.notRequired(),
          otherwise: (schema) => schema.notRequired()
        }),
        receivingRentalAmount: Yup.boolean().when('$isEditMode', {
          is: true,
          then: (schema) => schema.notRequired(),
          otherwise: (schema) => schema.notRequired()
        }),
        deliveryOfContractToClient: Yup.boolean().when('$isEditMode', {
          is: true,
          then: (schema) => schema.notRequired(),
          otherwise: (schema) => schema.notRequired()
        }),
        availabilityOfADriver: Yup.boolean().when('$isEditMode', {
          is: true,
          then: (schema) => schema.notRequired(),
          otherwise: (schema) => schema.notRequired()
        }),

        // Dropoff validation fields
        mileageAtDropOff: Yup.string().when('$isEditMode', {
          is: true,
          then: (schema) => schema.notRequired(),
          otherwise: (schema) => schema.notRequired()
        }),
        fuelStatusAtDropOff: Yup.string().when('$isEditMode', {
          is: true,
          then: (schema) => schema.notRequired(),
          otherwise: (schema) => schema.notRequired()
        }),
        fuelPrice: Yup.string().when('$isEditMode', {
          is: true,
          then: (schema) => schema.notRequired(),
          otherwise: (schema) => schema.notRequired()
        }),
        hgsFees: Yup.string().when('$isEditMode', {
          is: true,
          then: (schema) => schema.notRequired(),
          otherwise: (schema) => schema.notRequired()
        }),
        additionalMileageAtDropOff: Yup.string().when('$isEditMode', {
          is: true,
          then: (schema) => schema.notRequired(),
          otherwise: (schema) => schema.notRequired()
        }),
        additionalMileagePrice: Yup.string().when('$isEditMode', {
          is: true,
          then: (schema) => schema.notRequired(),
          otherwise: (schema) => schema.notRequired()
        })
      }),
    [intl]
  );

  // Combined validation schema
  const validationSchema = useMemo(() => {
    return baseValidationSchema.concat(editModeValidationSchema);
  }, [baseValidationSchema, editModeValidationSchema]);

  useEffect(() => {
    if (id) {
      getReservationDetails(id).then(setReservation);
    }
  }, [id]);

  const Actions = () => (
    <ToolbarActions>
      <button
        type="button"
        className="text-red-700 hover:text-white border bg-red-100 border-red-700 hover:bg-red-800 focus:ring-4 focus:outline-none focus:ring-red-300 font-medium rounded-lg text-xs px-5 py-2.5 text-center me-2 mb-2 dark:border-red-500 dark:text-red-500 dark:hover:text-white dark:hover:bg-red-600 dark:focus:ring-red-900"
        onClick={() => navigate(-1)}
      >
        <FormattedMessage id="COMMON.DISCARD" />
      </button>
      <button
        type="submit"
        className="focus:outline-none text-white bg-green-500 w-40 hover:bg-green-800 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-xs px-5 py-2.5 me-2 mb-2 dark:bg-green-600 dark:hover:bg-green-700 dark:focus:ring-green-800"
      >
        {reservation ? <FormattedMessage id="COMMON.SAVE" /> : <FormattedMessage id="COMMON.ADD" />}
      </button>
    </ToolbarActions>
  );

  const initialValues: AddReservationForm = useMemo((): AddReservationForm => {
    const today = new Date();
    const fourDaysLater = new Date();
    fourDaysLater.setDate(today.getDate() + 4);
    let numberOfDays = 4;

    if (pickupDate && dropoffDate) {
      const pickup = new Date(pickupDate);
      const dropoff = new Date(dropoffDate);
      const diffTime = Math.abs(dropoff.getTime() - pickup.getTime());
      numberOfDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }
    return {
      // Original fields
      id: '',
      customerId: createdCustomer?.id,
      customerFullName: createdCustomer?.name,
      initialCustomer: createdCustomer,
      vehicleId: vehicleId || '',
      dropOffDate: dropoffDate || fourDaysLater.toISOString().split('T')[0],
      pickUpDate: pickupDate || today.toISOString().split('T')[0],
      pickUpTime: '10:00',
      dropOffTime: '10:00',
      typeOfRent: reservationType || 'DAILY',
      numberOfDays: numberOfDays,
      dailyRate: 0,
      discount: 0,
      pickUpFullAddress: '',
      dropOffFullAddress: '',
      pickUpUserId: pickupUser || currentUser?.id,
      dropOffUserId: dropoffUser || currentUser?.id,
      selectedInsurance: '',
      reservationItems: [] as ReservationRequestItem[],

      // HandOver fields - Pickup
      mileageAtPickup: '',
      fuelStatusAtPickup: '',
      passportValidity: false,
      licenceValidity: false,
      fillInContractDetails: false,
      receivingRentalAmount: false,
      deliveryOfContractToClient: false,
      availabilityOfADriver: false,

      // HandOver fields - Dropoff
      mileageAtDropOff: '',
      fuelStatusAtDropOff: '',
      fuelPrice: '',
      hgsFees: '',
      additionalMileageAtDropOff: '',
      additionalMileagePrice: '',
      selectedViolations: [],
      selectedMaintenances: []
    };
  }, [currentUser?.id, createdCustomer]);

  const currentReservationInitialValues: AddReservationForm = useMemo(
    () => ({
      // Original fields from reservation
      id: reservation?.id || initialValues.id,
      customerId: reservation?.customerId || initialValues.customerId,
      customerFullName: reservation?.customerFullName || initialValues.customerFullName,
      initialCustomer:
        reservation?.customerId && reservation?.customerFullName
          ? {
              id: reservation.customerId,
              name: reservation.customerFullName
            }
          : initialValues.initialCustomer,
      vehicleId: reservation?.vehicleId || initialValues.vehicleId,
      vehiclePlate: reservation?.vehiclePlate || '',
      pickUpDate: reservation?.pickUpDate || initialValues.pickUpDate,
      pickUpTime: reservation?.pickUpTime || initialValues.pickUpTime,
      dropOffDate: reservation?.dropOffDate || initialValues.dropOffDate,
      dropOffTime: reservation?.dropOffTime || initialValues.dropOffTime,
      typeOfRent: reservation?.typeOfRent || initialValues.typeOfRent,
      numberOfDays: reservation?.numberOfDays || initialValues.numberOfDays,
      dailyRate: reservation?.dailyRate || initialValues.dailyRate,
      discount: reservation?.discount || initialValues.discount,
      pickUpFullAddress: reservation?.pickUpFullAddress || initialValues.pickUpFullAddress,
      dropOffFullAddress: reservation?.dropOffFullAddress || initialValues.dropOffFullAddress,
      pickUpUserId: reservation?.pickUpUserId || initialValues.pickUpUserId,
      dropOffUserId: reservation?.dropOffUserId || initialValues.dropOffUserId,
      selectedInsurance:
        reservation?.reservationItems?.find((item) => item.additionalServiceType === 'insurance')
          ?.additionalServiceId || initialValues.selectedInsurance,
      reservationItems:
        reservation?.reservationItems
          ?.filter(
            (item) =>
              item.additionalServiceType === 'service' || item.additionalServiceType === 'insurance'
          )
          .map((item) => ({
            itemId: item.id,
            additionalServiceId: item.additionalServiceId || '',
            quantity: item.quantity,
            price: item.price
          })) || initialValues.reservationItems,

      // HandOver fields from reservation - Pickup
      mileageAtPickup: reservation?.mileageAtPickup?.toString() || initialValues.mileageAtPickup,
      fuelStatusAtPickup:
        reservation?.fuelStatusAtPickup?.toString() || initialValues.fuelStatusAtPickup,
      passportValidity: reservation?.passportValidity || initialValues.passportValidity,
      licenceValidity: reservation?.licenceValidity || initialValues.licenceValidity,
      fillInContractDetails:
        reservation?.fillInContractDetails || initialValues.fillInContractDetails,
      receivingRentalAmount:
        reservation?.receivingRentalAmount || initialValues.receivingRentalAmount,
      deliveryOfContractToClient:
        reservation?.deliveryOfContractToClient || initialValues.deliveryOfContractToClient,
      availabilityOfADriver:
        reservation?.availabilityOfADriver || initialValues.availabilityOfADriver,

      // HandOver fields from reservation - Dropoff
      mileageAtDropOff: reservation?.mileageAtDropOff?.toString() || initialValues.mileageAtDropOff,
      fuelStatusAtDropOff:
        reservation?.fuelStatusAtDropOff?.toString() || initialValues.fuelStatusAtDropOff,
      fuelPrice: reservation?.fuelPrice?.toString() || initialValues.fuelPrice,
      hgsFees: reservation?.hgsFees?.toString() || initialValues.hgsFees,
      additionalMileageAtDropOff:
        reservation?.additionalMileageAtDropOff?.toString() ||
        initialValues.additionalMileageAtDropOff,
      additionalMileagePrice:
        reservation?.additionalMileagePrice?.toString() || initialValues.additionalMileagePrice
    }),
    [reservation, initialValues]
  );

  return (
    <>
      <Formik
        key={reservation?.id || 'add-reservation-form'}
        initialValues={id ? currentReservationInitialValues : initialValues}
        validationSchema={validationSchema}
        context={{ isEditMode: Boolean(id) }} // Pass edit mode context to validation
        enableReinitialize={true}
        onSubmit={async (values) => {
          const { selectedViolations, selectedMaintenances, ...reservation } = values;

          // If dropOffUserId is not selected, set it to current user's ID
          if (!reservation.dropOffUserId && currentUser?.id) {
            reservation.dropOffUserId = currentUser.id;
          }

          try {
            // Convert selected violations and maintenances to reservation item fields (for edit mode only)
            const reservationItemFields = id
              ? convertToReservationItemFields(selectedViolations || [], selectedMaintenances || [])
              : {};

            // Merge the reservation data with violation/maintenance fields
            const finalReservationData = {
              ...reservationPropsToReservationDetails(reservation),
              ...reservationItemFields
            };

            const response = id
              ? await updateReservation(finalReservationData)
              : await createReservation(reservationPropsToReservationDetails(reservation));
            enqueueSnackbar(response.message, {
              variant: 'success'
            });

            const result = response.result;

            if (reservation?.id || result?.id) {
              navigate(`/reservations/reservation/${result?.id || reservation?.id}`);
            }
          } catch (error) {
            if (axios.isAxiosError(error)) {
              const axiosError = error as AxiosError<ResponseModel<never>>;
              enqueueSnackbar(
                axiosError.response?.data.message || <FormattedMessage id="COMMON.ERROR" />,
                {
                  variant: 'error'
                }
              );
            } else {
              enqueueSnackbar(<FormattedMessage id="COMMON.ERROR" />, {
                variant: 'error'
              });
            }
          }
        }}
      >
        {() => {
          return (
            <Form className="pb-10">
              <PageNavbar />

              <Container>
                <Toolbar>
                  <ToolbarHeading>
                    <ToolbarPageTitle
                      text={
                        id
                          ? intl.formatMessage({ id: 'RESERVATION.EDIT_RESERVATION' })
                          : intl.formatMessage({ id: 'RESERVATION.ADD_RESERVATION' })
                      }
                    />
                  </ToolbarHeading>
                  <Actions />
                </Toolbar>

                <AddReservationPage
                  reservation={reservation}
                  isEditMode={Boolean(id)}
                  openAddCustomerModal={() => setOpenAddCustomerModal(true)}
                />
              </Container>
            </Form>
          );
        }}
      </Formik>
      <SearchCustomerModal
        open={openAddCustomerModal}
        onClose={() => setOpenAddCustomerModal(false)}
        onSuccess={(id, name) => setCreatedCustomer({ id, name })}
      />
    </>
  );
};

export { AddReservation };
