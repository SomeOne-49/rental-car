import { ResponseModel } from '@/api';
import {
  dropoffReservation,
  DropoffReservationRequest,
  getReservationDetails,
  pickupReservation,
  PickupReservationRequest,
  ReservationDetails,
  ReservationRequestItem
} from '@/api/reservations';
import { Container } from '@/components/container';
import { PageNavbar } from '@/pages/account';
import { Toolbar, ToolbarActions, ToolbarHeading, ToolbarPageTitle } from '@/partials/toolbar';
import { useAppRouting } from '@/routing/useAppRouting';
import axios, { AxiosError } from 'axios';
import { Form, Formik, useFormikContext } from 'formik';
import { useSnackbar } from 'notistack';
import { useEffect, useMemo, useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { useParams } from 'react-router';
import * as Yup from 'yup';
import { HandOverPage } from '.';
import { createScratch, MaintenanceDTO, ViolationDTO } from '@/api/cars';
import { CircularProgress } from '@mui/material';

interface HandOverForm {
  // Pickup fields
  mileageAtPickup?: string;
  fuelStatusAtPickup?: string;
  pickUpDate?: string;
  pickUpTime?: string;
  imageAtPickUpFile?: File | null;
  videoAtPickUpFile?: File | null;
  passportValidity?: boolean;
  licenceValidity?: boolean;
  fillInContractDetails?: boolean;
  receivingRentalAmount?: boolean;
  deliveryOfContractToClient?: boolean;
  availabilityOfADriver?: boolean;
  selectedInsurance?: string;
  reservationItems?: ReservationRequestItem[];
  scratchImages?: Record<number, File>;
  // Dropoff fields
  dropOffDate?: string;
  dropOffTime?: string;
  mileageAtDropOff?: string;
  fuelStatusAtDropOff?: string;
  imageAtDropOffFile?: File | null;
  videoAtDropOffFile?: File | null;
  fuelPrice?: string;
  hgsFees?: string;
  additionalMileageAtDropOff?: string;
  additionalMileagePrice?: string;
  selectedViolations?: ViolationDTO[];
  selectedMaintenances?: MaintenanceDTO[];
}

// Helper function to upload all scratches
const uploadAllScratches = async (
  scratchImages: Record<number, File>,
  vehicleId: string,
  reservationId: string
): Promise<void> => {
  const uploadPromises = Object.entries(scratchImages).map(async ([position, file]) => {
    const formData = new FormData();
    formData.append('scratches[0].place', position);
    formData.append('scratches[0].vehicleId', vehicleId);
    formData.append('scratches[0].imageFile', file);
    formData.append('scratches[0].explanationOf', '');
    formData.append('scratches[0].reservationId', reservationId);

    return createScratch(formData);
  });

  await Promise.all(uploadPromises);
};

// Helper function to convert selected items to separate fields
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

const HandOver = () => {
  const intl = useIntl();
  const { id } = useParams();
  const navigate = useAppRouting();
  const [reservation, setReservation] = useState<ReservationDetails | undefined>(undefined);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    if (id) {
      getReservationDetails(id).then(setReservation);
    }
  }, [id]);

  // Determine if this is pickup or dropoff based on fuelStatusAtPickup
  const isPickupDone = reservation?.fuelStatusAtPickup != null;
  const isDropoffFlow = isPickupDone;

  // Pickup validation schema
  const pickupValidationSchema = useMemo(
    () =>
      Yup.object({
        mileageAtPickup: Yup.string().required(
          intl.formatMessage({ id: 'RESERVATION.VALIDATION.MILEAGE_PICKUP_REQUIRED' })
        ),
        fuelStatusAtPickup: Yup.string().required(
          intl.formatMessage({ id: 'RESERVATION.VALIDATION.FUEL_STATUS_PICKUP_REQUIRED' })
        ),
        pickUpDate: Yup.date().required(
          intl.formatMessage({ id: 'RESERVATION.VALIDATION.PICKUP_DATE_REQUIRED' })
        ),
        pickUpTime: Yup.string().required(
          intl.formatMessage({ id: 'RESERVATION.VALIDATION.PICKUP_TIME_REQUIRED' })
        ),
        passportValidity: Yup.boolean().required(
          intl.formatMessage({ id: 'RESERVATION.VALIDATION.PASSPORT_VALIDITY_REQUIRED' })
        ),
        licenceValidity: Yup.boolean().required(
          intl.formatMessage({ id: 'RESERVATION.VALIDATION.LICENCE_VALIDITY_REQUIRED' })
        ),
        fillInContractDetails: Yup.boolean().required(
          intl.formatMessage({ id: 'RESERVATION.VALIDATION.FILL_CONTRACT_REQUIRED' })
        ),
        receivingRentalAmount: Yup.boolean().required(
          intl.formatMessage({ id: 'RESERVATION.VALIDATION.RECEIVING_RENTAL_AMOUNT_REQUIRED' })
        ),
        deliveryOfContractToClient: Yup.boolean().required(
          intl.formatMessage({ id: 'RESERVATION.VALIDATION.DELIVERY_CONTRACT_REQUIRED' })
        ),
        availabilityOfADriver: Yup.boolean().required(
          intl.formatMessage({ id: 'RESERVATION.VALIDATION.AVAILABILITY_DRIVER_REQUIRED' })
        ),
        imageAtPickUpFile: Yup.mixed()
          .required(intl.formatMessage({ id: 'RESERVATION.VALIDATION.IMAGE_PICKUP_REQUIRED' }))
          .test('fileSize', 'File too large', (value) => {
            if (!value) return false;
            return (value as File).size <= 5242880; // 5MB
          }),
        videoAtPickUpFile: Yup.mixed()
          .required(intl.formatMessage({ id: 'RESERVATION.VALIDATION.VIDEO_PICKUP_REQUIRED' }))
          .test('fileSize', 'File too large', (value) => {
            if (!value) return false;
            return (value as File).size <= 52428800; // 50MB
          }),
        scratchImages: Yup.mixed().test(
          'all-scratches',
          intl.formatMessage({ id: 'RESERVATION.VALIDATION.ALL_SCRATCHES_REQUIRED' }),
          (value) => {
            if (!value) return false;
            const images = value as Record<number, File>;
            for (let i = 1; i <= 12; i++) {
              if (!images[i]) return false;
            }
            return true;
          }
        ),
        reservationItems: Yup.array()
      }),
    [intl]
  );

  const dropoffValidationSchema = useMemo(
    () =>
      Yup.object({
        dropOffDate: Yup.date().required(
          intl.formatMessage({ id: 'RESERVATION.VALIDATION.DROPOFF_DATE_REQUIRED' })
        ),
        dropOffTime: Yup.string().required(
          intl.formatMessage({ id: 'RESERVATION.VALIDATION.DROPOFF_TIME_REQUIRED' })
        ),
        mileageAtDropOff: Yup.string().required(
          intl.formatMessage({ id: 'RESERVATION.VALIDATION.MILEAGE_DROPOFF_REQUIRED' })
        ),
        additionalMileageAtDropOff: Yup.string().required(
          intl.formatMessage({ id: 'RESERVATION.VALIDATION.ADDITIONAL_MILEAGE_DROPOFF_REQUIRED' })
        ),
        additionalMileagePrice: Yup.string().required(
          intl.formatMessage({ id: 'RESERVATION.VALIDATION.ADDITIONAL_MILEAGE_PRICE_REQUIRED' })
        ),
        fuelStatusAtDropOff: Yup.string().required(
          intl.formatMessage({ id: 'RESERVATION.VALIDATION.FUEL_STATUS_DROPOFF_REQUIRED' })
        ),
        fuelPrice: Yup.string().required(
          intl.formatMessage({ id: 'RESERVATION.VALIDATION.FUEL_PRICE_REQUIRED' })
        ),
        hgsFees: Yup.string().required(
          intl.formatMessage({ id: 'RESERVATION.VALIDATION.HGS_FEES_REQUIRED' })
        ),
        imageAtDropOffFile: Yup.mixed()
          .required(intl.formatMessage({ id: 'RESERVATION.VALIDATION.IMAGE_DROPOFF_REQUIRED' }))
          .test('fileSize', 'File too large', (value) => {
            if (!value) return false;
            return (value as File).size <= 5242880; // 5MB
          }),
        videoAtDropOffFile: Yup.mixed()
          .required(intl.formatMessage({ id: 'RESERVATION.VALIDATION.VIDEO_DROPOFF_REQUIRED' }))
          .test('fileSize', 'File too large', (value) => {
            if (!value) return false;
            return (value as File).size <= 52428800; // 50MB
          }),
        scratchImages: Yup.mixed().test(
          'all-scratches',
          intl.formatMessage({ id: 'RESERVATION.VALIDATION.ALL_SCRATCHES_REQUIRED' }),
          (value) => {
            if (!value) return false;
            const images = value as Record<number, File>;
            for (let i = 1; i <= 12; i++) {
              if (!images[i]) return false;
            }
            return true;
          }
        )
      }),
    [intl]
  );

  // Choose validation schema based on flow
  const validationSchema = isDropoffFlow ? dropoffValidationSchema : pickupValidationSchema;

  const Actions = ({ isSubmitting }: { isSubmitting: boolean }) => {
    const { values } = useFormikContext<HandOverForm>();
    const rentalRequirementsChecked = useMemo(() => {
      return (
        values.passportValidity &&
        values.licenceValidity &&
        values.fillInContractDetails &&
        values.receivingRentalAmount &&
        values.deliveryOfContractToClient &&
        values.availabilityOfADriver
      );
    }, [values]);

    return (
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
          disabled={(!rentalRequirementsChecked && !isDropoffFlow) || isSubmitting}
          className="flex gap-2 items-center focus:outline-none text-white bg-green-500 w-40 hover:bg-green-800 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-xs px-5 py-2.5 me-2 mb-2 dark:bg-green-600 dark:hover:bg-green-700 dark:focus:ring-green-800 disabled:bg-gray-600 disabled:cursor-not-allowed"
        >
          {isSubmitting ? (
            <>
              <CircularProgress size={16} color="inherit" className="mr-2" />
              <FormattedMessage id="COMMON.SAVING" defaultMessage="Saving..." />
            </>
          ) : isDropoffFlow ? (
            <FormattedMessage
              id="RESERVATION.HANDOVER.COMPLETE_DROPOFF"
              defaultMessage="Complete Dropoff"
            />
          ) : (
            <FormattedMessage
              id="RESERVATION.HANDOVER.COMPLETE_PICKUP"
              defaultMessage="Complete Pickup"
            />
          )}
        </button>
      </ToolbarActions>
    );
  };

  const initialValues: HandOverForm = useMemo((): HandOverForm => {
    return {
      // Pickup fields
      mileageAtPickup: '',
      fuelStatusAtPickup: '',
      pickUpDate: new Date().toISOString().split('T')[0],
      pickUpTime: '12:00',
      imageAtPickUpFile: undefined,
      videoAtPickUpFile: undefined,
      passportValidity: false,
      licenceValidity: false,
      fillInContractDetails: false,
      receivingRentalAmount: false,
      deliveryOfContractToClient: false,
      availabilityOfADriver: false,
      selectedInsurance: '',
      reservationItems: [],
      scratchImages: {},
      // Dropoff fields
      dropOffDate: new Date().toISOString().split('T')[0],
      dropOffTime: '12:00',
      mileageAtDropOff: '',
      fuelStatusAtDropOff: '',
      imageAtDropOffFile: undefined,
      videoAtDropOffFile: undefined,
      fuelPrice: '',
      hgsFees: '',
      additionalMileageAtDropOff: '',
      additionalMileagePrice: '',
      selectedViolations: [],
      selectedMaintenances: []
    };
  }, []);

  const currentReservationInitialValues: HandOverForm = useMemo(
    () => ({
      // Pickup fields from reservation
      mileageAtPickup: reservation?.mileageAtPickup?.toString() || initialValues.mileageAtPickup,
      fuelStatusAtPickup:
        reservation?.fuelStatusAtPickup?.toString() || initialValues.fuelStatusAtPickup,
      pickUpDate: reservation?.pickUpDate || initialValues.pickUpDate,
      pickUpTime: reservation?.pickUpTime || initialValues.pickUpTime,
      imageAtPickUpFile: initialValues.imageAtPickUpFile,
      videoAtPickUpFile: initialValues.videoAtPickUpFile,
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
      selectedInsurance:
        reservation?.reservationItems?.find((item) => item.additionalServiceType === 'insurance')
          ?.additionalServiceId || initialValues.selectedInsurance,
      reservationItems:
        reservation?.reservationItems
          ?.filter((item) => item.additionalServiceType !== 'vehicle_rental')
          .map((item) => ({
            itemId: item.id,
            additionalServiceId: item.additionalServiceId || '',
            quantity: item.quantity,
            price: item.price
          })) || initialValues.reservationItems,
      scratchImages: initialValues.scratchImages,
      // Dropoff fields from reservation
      dropOffDate: reservation?.dropOffDate || initialValues.dropOffDate,
      dropOffTime: reservation?.dropOffTime || initialValues.dropOffTime,
      mileageAtDropOff: reservation?.mileageAtDropOff?.toString() || initialValues.mileageAtDropOff,
      fuelStatusAtDropOff:
        reservation?.fuelStatusAtDropOff?.toString() || initialValues.fuelStatusAtDropOff,
      imageAtDropOffFile: initialValues.imageAtDropOffFile,
      videoAtDropOffFile: initialValues.videoAtDropOffFile,
      fuelPrice: reservation?.fuelPrice?.toString() || initialValues.fuelPrice,
      hgsFees: reservation?.hgsFees?.toString() || initialValues.hgsFees,
      additionalMileageAtDropOff:
        reservation?.additionalMileageAtDropOff?.toString() ||
        initialValues.additionalMileageAtDropOff,
      additionalMileagePrice:
        reservation?.additionalMileagePrice?.toString() || initialValues.additionalMileagePrice,
      //Initialize empty arrays for selections
      selectedViolations: initialValues.selectedViolations,
      selectedMaintenances: initialValues.selectedMaintenances
    }),
    [reservation, initialValues]
  );

  return (
    <Formik
      key={reservation?.id || 'add-reservation-form'}
      initialValues={id ? currentReservationInitialValues : initialValues}
      validationSchema={validationSchema}
      onSubmit={async (values) => {
        const { selectedViolations, selectedMaintenances, scratchImages, ...formData } = values;
        setIsSubmitting(true);
        try {
          let response;

          if (id && isDropoffFlow) {
            // Convert selected items to separate fields
            const reservationItemFields = convertToReservationItemFields(
              selectedViolations || [],
              selectedMaintenances || []
            );

            // Handle dropoff operation
            const dropoffRequest: DropoffReservationRequest = {
              dropOffDate: formData.dropOffDate || '',
              dropOffTime: formData.dropOffTime || '',
              imageAtDropOffFile: formData.imageAtDropOffFile || undefined,
              videoAtDropOffFile: formData.videoAtDropOffFile || undefined,
              mileageAtDropOff: formData.mileageAtDropOff || '',
              additionalMileageAtDropOff: formData.additionalMileageAtDropOff || '',
              additionalMileagePrice: formData.additionalMileagePrice || '',
              fuelStatusAtDropOff: formData.fuelStatusAtDropOff || '',
              fuelPrice: formData.fuelPrice || '',
              hgsFees: formData.hgsFees || '',
              ...reservationItemFields
            };

            response = await dropoffReservation(id, dropoffRequest);

            if (scratchImages && reservation?.vehicleId && reservation.id) {
              await uploadAllScratches(scratchImages, reservation.vehicleId, reservation.id);
            }
          } else if (id && !isDropoffFlow) {
            // Handle pickup operation
            const pickupRequest: PickupReservationRequest = {
              mileageAtPickup: formData.mileageAtPickup || '',
              fuelStatusAtPickup: formData.fuelStatusAtPickup || '',
              pickUpDate: formData.pickUpDate || '',
              pickUpTime: formData.pickUpTime || '',
              imageAtPickUpFile: formData.imageAtPickUpFile || undefined,
              videoAtPickUpFile: formData.videoAtPickUpFile || undefined,
              passportValidity: formData.passportValidity || false,
              licenceValidity: formData.licenceValidity || false,
              fillInContractDetails: formData.fillInContractDetails || false,
              receivingRentalAmount: formData.receivingRentalAmount || false,
              deliveryOfContractToClient: formData.deliveryOfContractToClient || false,
              availabilityOfADriver: formData.availabilityOfADriver || false,
              reservationItems: formData.reservationItems || []
            };

            response = await pickupReservation(id, pickupRequest);

            if (scratchImages && reservation?.vehicleId && reservation.id) {
              await uploadAllScratches(scratchImages, reservation.vehicleId, reservation.id);
            }
          } else {
            // No reservation ID provided - this shouldn't happen in handover flow
            enqueueSnackbar('No reservation found for handover', {
              variant: 'error'
            });
            return;
          }

          enqueueSnackbar(response.message, {
            variant: 'success'
          });

          // Navigate back to reservations list
          navigate('/reservations/reservation');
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
        } finally {
          setIsSubmitting(false);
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
                      isDropoffFlow
                        ? intl.formatMessage({
                            id: 'RESERVATION.HANDOVER.DROPOFF_TITLE',
                            defaultMessage: 'Vehicle Dropoff'
                          })
                        : intl.formatMessage({
                            id: 'RESERVATION.HANDOVER.PICKUP_TITLE',
                            defaultMessage: 'Vehicle Pickup'
                          })
                    }
                  />
                </ToolbarHeading>
                <Actions isSubmitting={isSubmitting} />
              </Toolbar>

              <HandOverPage reservation={reservation} />
            </Container>
          </Form>
        );
      }}
    </Formik>
  );
};

export { HandOver };
