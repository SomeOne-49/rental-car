import {
  AdditionalService,
  getAdditionalServices,
  ReservationRequestItem
} from '@/api/reservations';

import ShieldIcon from '@/pages/vehicle/blocks/svg/ShieldIcon';

import { useQuery } from '@tanstack/react-query';
import { Field, FieldProps } from 'formik';
import { Check, Minus, Plus, Trash } from 'lucide-react';

import { FormattedMessage, useIntl } from 'react-intl';

const InsuranceSection = ({ numberOfDays = 1 }: { numberOfDays?: number }) => {
  const intl = useIntl();

  const { data: servicesData } = useQuery({
    queryKey: ['additional-services-insurance'],
    queryFn: () => getAdditionalServices({ type: 'insurance', size: 100 })
  });

  const availableServices = servicesData?.data || [];
  const insuranceServices = availableServices.filter(
    (service) => service.status && service.type.toLowerCase().includes('insurance')
  );

  const getServiceName = (service: AdditionalService, locale: string) => {
    switch (locale) {
      case 'ar':
        return service.nameAr;
      case 'tr':
        return service.nameTr;
      default:
        return service.nameEn;
    }
  };

  return (
    <div className="grid gap-2.5">
      <label className="font-semibold">
        <FormattedMessage id="RESERVATION.ADD.INSURANCE.TITLE" defaultMessage="Insurance" />
      </label>
      <div className="max-h-96 overflow-auto">
        <Field name="selectedInsurance">
          {({ form }: FieldProps) => {
            const selectedInsurance: string = form.values.selectedInsurance || '';

            const selectInsurance = (serviceId: string, price?: number) => {
              const service = insuranceServices.find((s) => s.id === serviceId);
              if (service) {
                // Clear any existing insurance from additionalServices
                const currentServices: ReservationRequestItem[] =
                  form.values.reservationItems || [];
                const nonInsuranceServices = currentServices.filter(
                  (s) => !insuranceServices.some((ins) => ins.id === s.additionalServiceId)
                );

                // Add the selected insurance
                const insuranceItem = {
                  itemId: '',
                  additionalServiceId: serviceId,
                  quantity: 1,
                  price: price || service.defaultPrice,
                  type: 'insurance'
                };

                form.setFieldValue('selectedInsurance', serviceId);
                form.setFieldValue('reservationItems', [...nonInsuranceServices, insuranceItem]);
              }
            };

            const clearInsurance = () => {
              const currentServices: ReservationRequestItem[] = form.values.reservationItems || [];
              const nonInsuranceServices = currentServices.filter(
                (s) => !insuranceServices.some((ins) => ins.id === s.additionalServiceId)
              );
              form.setFieldValue('selectedInsurance', '');
              form.setFieldValue('reservationItems', nonInsuranceServices);
            };

            return (
              <div className="space-y-3">
                {insuranceServices.map((service) => {
                  const isSelected = selectedInsurance === service.id;

                  return (
                    <div
                      key={service.id}
                      className={`flex items-center justify-between p-4 border rounded-lg transition-all duration-200 ${
                        isSelected
                          ? 'border-green-300 bg-green-50'
                          : 'bg-gray-100 hover:bg-gray-300 dark:bg-gray-800 dark:hover:bg-gray-900 '
                      }`}
                    >
                      {/* Left side - Service Name */}
                      <div className="flex-1 flex gap-3 items-center">
                        <ShieldIcon />
                        <h4
                          className={`font-semibold ${
                            isSelected
                              ? 'text-gray-900 dark:text-gray-100'
                              : 'text-gray-700 dark:text-gray-300'
                          }`}
                        >
                          {getServiceName(service, intl.locale)}
                        </h4>
                      </div>

                      {/* Right side - Price, Days, and Selection */}
                      <div className="flex items-center gap-[120px]">
                        {/* Price and Days */}
                        <div className={`text-sm ${'text-gray-700 dark:text-gray-300'}`} dir="ltr">
                          {service.specialPrice} $ X {numberOfDays}
                        </div>

                        {/* Selection Button */}
                        <button
                          type="button"
                          className={`btn btn-sm btn-icon ${
                            isSelected
                              ? 'bg-blue-500 text-white hover:bg-indigo-900'
                              : 'bg-gray-200 text-gray-800 hover:bg-gray-360 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600'
                          }`}
                          onClick={() => {
                            if (isSelected) {
                              clearInsurance();
                            } else {
                              selectInsurance(service.id, service.specialPrice);
                            }
                          }}
                        >
                          {isSelected ? <Check size={16} /> : <Plus size={16} />}
                        </button>
                      </div>
                    </div>
                  );
                })}

                {insuranceServices.length === 0 && (
                  <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                    <FormattedMessage
                      id="RESERVATION.ADD.INSURANCE.NO_INSURANCE_AVAILABLE"
                      defaultMessage="No insurance options available"
                    />
                  </div>
                )}
              </div>
            );
          }}
        </Field>
      </div>
    </div>
  );
};

const AdditionalServicesSection = () => {
  const intl = useIntl();

  const { data: servicesData } = useQuery({
    queryKey: ['additional-services-service'],
    queryFn: () => getAdditionalServices({ type: 'service', size: 100 })
  });

  const availableServices = servicesData?.data || [];
  const additionalServices = availableServices.filter(
    (service) => service.status && !service.type.toLowerCase().includes('insurance')
  );

  const getServiceName = (service: AdditionalService, locale: string) => {
    switch (locale) {
      case 'ar':
        return service.nameAr;
      case 'tr':
        return service.nameTr;
      default:
        return service.nameEn;
    }
  };

  const getServiceDescription = (service: AdditionalService, locale: string) => {
    switch (locale) {
      case 'ar':
        return service.descriptionAr;
      case 'tr':
        return service.descriptionTr;
      default:
        return service.descriptionEn;
    }
  };

  return (
    <div className="grid gap-2.5">
      <label className="font-semibold">
        <FormattedMessage
          id="RESERVATION.ADD.ADDITIONAL_SERVICES.TITLE"
          defaultMessage="Additional Services"
        />
      </label>
      <div className="max-h-96 overflow-auto">
        <Field name="reservationItems">
          {({ form }: FieldProps) => {
            // Track service quantities in local state-like object
            const serviceQuantities: { [key: string]: { quantity: number; price: number } } = {};

            // Initialize with current form values (excluding insurance)
            const currentServices: ReservationRequestItem[] = form.values.reservationItems || [];
            const insuranceServices = availableServices.filter(
              (service) => service.status && service.type.toLowerCase().includes('insurance')
            );

            // Only track non-insurance services
            currentServices
              .filter(
                (service) =>
                  !insuranceServices.some((ins) => ins.id === service.additionalServiceId)
              )
              .forEach((service) => {
                serviceQuantities[service.additionalServiceId] = {
                  quantity: service.quantity || 0,
                  price: service.price || 0
                };
              });

            const updateServiceQuantity = (
              serviceId: string,
              quantity: number,
              price: number,
              isDailyPrice: boolean
            ) => {
              const currentServices: ReservationRequestItem[] = form.values.reservationItems || [];

              if (quantity > 0) {
                // Add or update service
                const existingIndex = currentServices.findIndex(
                  (s) => s.additionalServiceId === serviceId
                );

                if (existingIndex >= 0) {
                  // Update existing service
                  const updatedServices = [...currentServices];
                  updatedServices[existingIndex] = {
                    ...updatedServices[existingIndex],
                    quantity,
                    price
                  };
                  form.setFieldValue('reservationItems', updatedServices);
                } else {
                  // Add new service
                  const newService = {
                    itemId: '',
                    additionalServiceId: serviceId,
                    quantity,
                    price,
                    isDailyPrice
                  };
                  form.setFieldValue('reservationItems', [...currentServices, newService]);
                }
              } else {
                // Remove service if quantity is 0
                const filteredServices = currentServices.filter(
                  (s) => s.additionalServiceId !== serviceId
                );
                form.setFieldValue('reservationItems', filteredServices);
              }
            };

            return (
              <div className="space-y-3">
                {additionalServices.map((service) => {
                  const currentServiceData = currentServices.find(
                    (s) => s.additionalServiceId === service.id
                  );

                  const quantity = currentServiceData?.quantity || 0;
                  let price = currentServiceData?.price;
                  const priceOrDefault = price || service.specialPrice;
                  const isSelected = quantity > 0;
                  if (!isSelected) price = priceOrDefault;

                  // Render new design
                  return (
                    <div
                      key={service.id}
                      className={`flex items-center gap-6 p-4 border rounded-lg transition-all duration-200 ${
                        isSelected
                          ? 'border-green-300 bg-green-50'
                          : 'bg-gray-100 hover:bg-gray-300 dark:bg-gray-800 dark:hover:bg-gray-900 '
                      }`}
                    >
                      {/* Left side - Title and Description */}
                      <div className="flex-1 space-y-1">
                        <h4
                          className={`font-semibold ${
                            isSelected
                              ? 'text-gray-900 dark:text-gray-100'
                              : 'text-gray-700 dark:text-gray-300'
                          }`}
                        >
                          {getServiceName(service, intl.locale)}
                        </h4>
                        <p
                          className={`text-sm ${
                            isSelected
                              ? 'text-gray-600 dark:text-gray-300'
                              : 'text-gray-500 dark:text-gray-400'
                          }`}
                        >
                          {getServiceDescription(service, intl.locale)}
                        </p>
                      </div>

                      {/* Right side - Max quantity, Price, Quantity, and Control button */}
                      <div className="flex items-center gap-8">
                        {/* Max quantity and Price */}
                        <div className="text-right">
                          <div className={`text-sm ${'text-gray-700 dark:text-gray-300'}`}>
                            (max.{service.maxQuantity}) {priceOrDefault}$
                          </div>
                        </div>

                        <div className="flex items-center gap-2 min-w-28 justify-end">
                          {/* Left side - Delete/Minus button (only show if quantity > 0) */}
                          {quantity > 0 && (
                            <button
                              type="button"
                              className={`btn btn-sm btn-icon btn-danger `}
                              onClick={() => {
                                if (quantity === 1) {
                                  // Delete completely when quantity is 1
                                  updateServiceQuantity(
                                    service.id,
                                    0,
                                    priceOrDefault,
                                    service.isDailyPrice
                                  );
                                } else {
                                  // Decrease by 1 when quantity > 1
                                  updateServiceQuantity(
                                    service.id,
                                    quantity - 1,
                                    priceOrDefault,
                                    service.isDailyPrice
                                  );
                                }
                              }}
                            >
                              {quantity === 1 ? <Trash size={16} /> : <Minus size={16} />}
                            </button>
                          )}

                          {/* Quantity number */}
                          <span className="text-lg font-semibold text-gray-900 dark:text-gray-100 min-w-[2rem] text-center">
                            {quantity}
                          </span>

                          {/* Right side - Plus button (always visible) */}
                          <button
                            type="button"
                            className="btn btn-sm btn-icon bg-gray-200 border-gray-400"
                            onClick={() => {
                              if (quantity < service.maxQuantity) {
                                updateServiceQuantity(
                                  service.id,
                                  quantity + 1,
                                  priceOrDefault,
                                  service.isDailyPrice
                                );
                              }
                            }}
                            disabled={quantity >= service.maxQuantity}
                          >
                            <Plus size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {additionalServices.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <FormattedMessage
                      id="RESERVATION.ADD.ADDITIONAL_SERVICES.NO_SERVICES_AVAILABLE"
                      defaultMessage="No additional services available"
                    />
                  </div>
                )}
              </div>
            );
          }}
        </Field>
      </div>
    </div>
  );
};

const TotalPriceComponent = ({ form }: { form: any }) => {
  // Calculate total price
  const calculateTotalPrice = () => {
    const dailyRate = parseFloat(form.values.dailyRate) || 0;
    const numberOfDays = parseFloat(form.values.numberOfDays) || 0;
    const discount = parseFloat(form.values.discount) || 0;
    const additionalServices: ReservationRequestItem[] = form.values.reservationItems || [];
    const violations: any[] = form.values.selectedViolations || [];
    const maintenance: any[] = form.values.selectedMaintenance || [];

    // Calculate rental cost
    const rentalCost = dailyRate * numberOfDays;

    // Calculate additional services cost
    const servicesCost = additionalServices.reduce((total, service) => {
      const quantity = service.quantity || 0;
      const price =
        service.isDailyPrice || service.type === 'insurance'
          ? service.price * numberOfDays
          : service.price || 0;
      return total + quantity * price;
    }, 0);

    // Calculate violations and maintenance costs
    const violationsCost = violations.reduce((total, violation) => {
      return total + (violation.amount || 0);
    }, 0);
    const maintenanceCost = maintenance.reduce((total, item) => {
      return total + (item.amount || 0);
    }, 0);

    return rentalCost + servicesCost + violationsCost + maintenanceCost - discount;
  };

  const totalAmount = calculateTotalPrice();

  return (
    <div className="text-center">
      <div className="text-sm font-medium text-blue-500">
        <FormattedMessage id="RESERVATION.ADD.TOTAL_AMOUNT" defaultMessage="TOTAL AMOUNT" />
      </div>
      <div className="text-2xl font-bold">
        {totalAmount.toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
        })}
      </div>
    </div>
  );
};

export { AdditionalServicesSection, InsuranceSection, TotalPriceComponent };
