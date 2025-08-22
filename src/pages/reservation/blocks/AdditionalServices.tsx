import {
  AdditionalService,
  getAdditionalServices,
  ReservationRequestItem
} from '@/api/reservations';

import { KeenIcon } from '@/components';

import { useQuery } from '@tanstack/react-query';
import { Field, FieldProps } from 'formik';

import { FormattedMessage, useIntl } from 'react-intl';

const InsuranceSection = () => {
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
    <div className="card grid gap-2.5 border border-indigo-500 border-dashed">
      <label className="card-header">
        <FormattedMessage id="RESERVATION.ADD.INSURANCE.TITLE" defaultMessage="Insurance" />
      </label>
      <div className="card-body max-h-96 overflow-auto">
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

            const updateInsurancePrice = (serviceId: string, price: number) => {
              const currentServices: ReservationRequestItem[] = form.values.reservationItems || [];
              const existingIndex = currentServices.findIndex(
                (s) => s.additionalServiceId === serviceId
              );

              if (existingIndex >= 0) {
                const updatedServices = [...currentServices];
                updatedServices[existingIndex] = {
                  ...updatedServices[existingIndex],
                  price
                };
                form.setFieldValue('reservationItems', updatedServices);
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
                  const currentServices: ReservationRequestItem[] =
                    form.values.reservationItems || [];
                  const currentInsurance = currentServices.find(
                    (s) => s.additionalServiceId === service.id
                  );
                  let currentPrice = currentInsurance?.price;
                  if (!isSelected) currentPrice = currentPrice || service.specialPrice;

                  return (
                    <div
                      key={service.id}
                      className={`grid grid-cols-12 gap-3 p-3 border rounded-lg transition-all duration-200 ${
                        isSelected
                          ? 'border-green-500 bg-green-50'
                          : 'border-gray-200 bg-gray-50 dark:bg-[#15171c]'
                      }`}
                    >
                      {/* Service Name */}
                      <div className="col-span-4">
                        <label
                          className={`text-sm font-medium ${
                            isSelected ? 'text-black' : 'text-gray-500'
                          }`}
                        >
                          {getServiceName(service, intl.locale)}
                        </label>
                        <p
                          className={`text-xs ${isSelected ? 'text-gray-500' : 'text-gray-400 dark:text-gray-800'}`}
                        >
                          {service.unit}
                        </p>
                      </div>

                      {/* Price */}
                      <div className="col-span-3">
                        <label
                          className={`text-xs ${isSelected ? 'text-gray-600' : 'text-gray-400 dark:text-gray-800'}`}
                        >
                          <FormattedMessage
                            id="RESERVATION.ADD.INSURANCE.PRICE"
                            defaultMessage="Price"
                          />
                        </label>
                        <input
                          type="number"
                          className={`input w-full ${
                            isSelected
                              ? 'bg-white border-gray-300'
                              : 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed'
                          }`}
                          min={service.specialPrice}
                          max={service.defaultPrice}
                          value={currentPrice}
                          disabled={!isSelected}
                          onChange={(e) => {
                            const value = parseFloat(e.target.value);
                            if (isSelected) {
                              updateInsurancePrice(service.id, value);
                            }
                          }}
                          onBlur={(e) => {
                            const value = parseFloat(e.target.value);
                            if (isSelected) {
                              // If field is empty or NaN, set to minimum price
                              if (!value || isNaN(value)) {
                                updateInsurancePrice(service.id, service.specialPrice);
                                return;
                              }
                              // Enforce minimum price validation
                              if (value < service.specialPrice) {
                                updateInsurancePrice(service.id, service.specialPrice);
                              }
                              // Enforce maximum price validation
                              if (value > service.defaultPrice) {
                                updateInsurancePrice(service.id, service.defaultPrice);
                              }
                            }
                          }}
                        />
                        {service.specialPrice !== service.defaultPrice && (
                          <p
                            className={`text-xs ${isSelected ? 'text-gray-500' : 'text-gray-400 dark:text-gray-800'}`}
                          >
                            Min: {service.specialPrice} | Max: {service.defaultPrice}
                          </p>
                        )}
                      </div>

                      {/* Selection */}
                      <div className="col-span-3">
                        <label
                          className={`text-xs text-center block ${
                            isSelected ? 'text-gray-600' : 'text-gray-400 dark:text-gray-800'
                          }`}
                        >
                          <FormattedMessage
                            id="RESERVATION.ADD.INSURANCE.SELECTION"
                            defaultMessage="Selection"
                          />
                        </label>
                        <div className="flex items-center justify-center gap-2">
                          <button
                            type="button"
                            className={`btn btn-sm ${
                              isSelected
                                ? 'bg-green-600 text-white border-green-600 hover:bg-green-700'
                                : 'bg-white text-green-600 border-green-600 hover:bg-green-50'
                            }`}
                            onClick={() => {
                              if (isSelected) {
                                clearInsurance();
                              } else {
                                selectInsurance(service.id, currentPrice);
                              }
                            }}
                          >
                            {isSelected ? 'Selected' : 'Select'}
                          </button>
                        </div>
                      </div>

                      {/* Remove Button */}
                      <div className="col-span-2 flex items-center justify-center">
                        {isSelected && (
                          <button
                            type="button"
                            onClick={() => clearInsurance()}
                            className="btn btn-sm btn-icon btn-danger"
                            title={intl.formatMessage({
                              id: 'COMMON.REMOVE',
                              defaultMessage: 'Remove'
                            })}
                          >
                            <KeenIcon icon="trash" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}

                {insuranceServices.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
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

  return (
    <div className="card grid gap-2.5 border border-indigo-500 border-dashed">
      <label className="card-header">
        <FormattedMessage
          id="RESERVATION.ADD.ADDITIONAL_SERVICES.TITLE"
          defaultMessage="Additional Services"
        />
      </label>
      <div className="card-body max-h-96 overflow-auto">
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

                  return (
                    <div
                      key={service.id}
                      className={`grid grid-cols-12 gap-3 p-3 border rounded-lg transition-all duration-200 ${
                        isSelected
                          ? 'border-green-500 bg-green-300'
                          : 'border-gray-200 bg-gray-50 dark:bg-[#15171c]'
                      }`}
                    >
                      {/* Service Name */}
                      <div className="col-span-4">
                        <label
                          className={`text-sm font-medium ${
                            isSelected ? 'text-gray-900 dark:text-black' : 'text-gray-500'
                          }`}
                        >
                          {getServiceName(service, intl.locale)}
                        </label>
                        <p
                          className={`text-xs ${isSelected ? 'text-gray-500' : 'text-gray-400 dark:text-gray-800'}`}
                        >
                          Max: {service.maxQuantity} {service.unit}(s)
                        </p>
                      </div>

                      {/* Price */}
                      <div className="col-span-3">
                        <label
                          className={`text-xs ${isSelected ? 'text-gray-600' : 'text-gray-400 dark:text-gray-800'}`}
                        >
                          <FormattedMessage
                            id="RESERVATION.ADD.ADDITIONAL_SERVICES.PRICE"
                            defaultMessage="Price"
                          />
                          {service.isDailyPrice && (
                            <span className="text-red-400 text-[10px]">
                              {' '}
                              / {intl.formatMessage({ id: 'RESERVATIONS.TYPE_OF_RENT.DAILY' })}
                            </span>
                          )}
                        </label>
                        <input
                          type="number"
                          className={`input w-full ${
                            isSelected
                              ? 'bg-white border-gray-300'
                              : 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed'
                          }`}
                          min={service.specialPrice}
                          max={service.defaultPrice}
                          value={price}
                          disabled={!isSelected}
                          onChange={(e) => {
                            const value = parseFloat(e.target.value);
                            updateServiceQuantity(
                              service.id,
                              quantity,
                              value,
                              service.isDailyPrice
                            );
                          }}
                          onBlur={(e) => {
                            const value = parseFloat(e.target.value);
                            // If field is empty or NaN, set to minimum price
                            if (!value || isNaN(value)) {
                              updateServiceQuantity(
                                service.id,
                                quantity,
                                service.specialPrice,
                                service.isDailyPrice
                              );
                              return;
                            }
                            // Enforce minimum price validation
                            if (value < service.specialPrice) {
                              updateServiceQuantity(
                                service.id,
                                quantity,
                                service.specialPrice,
                                service.isDailyPrice
                              );
                            }
                            // Enforce maximum price validation
                            if (value > service.defaultPrice) {
                              updateServiceQuantity(
                                service.id,
                                quantity,
                                service.defaultPrice,
                                service.isDailyPrice
                              );
                            }
                          }}
                        />
                        <p
                          className={`text-xs ${isSelected ? 'text-gray-500' : 'text-gray-400 dark:text-gray-800'}`}
                        >
                          Min: {service.specialPrice} | Max: {service.defaultPrice}
                        </p>
                      </div>

                      {/* Quantity */}
                      <div className="col-span-3">
                        <label
                          className={`text-xs text-center block ${
                            isSelected ? 'text-gray-600' : 'text-gray-400 dark:text-gray-800'
                          }`}
                        >
                          <FormattedMessage
                            id="RESERVATION.ADD.ADDITIONAL_SERVICES.QUANTITY"
                            defaultMessage="Quantity"
                          />
                        </label>
                        <div className="flex items-center justify-center gap-1">
                          <button
                            type="button"
                            className={`btn btn-sm btn-icon ${
                              isSelected && quantity > 0
                                ? 'btn-light hover:bg-gray-200'
                                : 'btn-light cursor-not-allowed'
                            }`}
                            onClick={() => {
                              if (isSelected && quantity > 0) {
                                const newQuantity = Math.max(0, quantity - 1);
                                updateServiceQuantity(
                                  service.id,
                                  newQuantity,
                                  priceOrDefault,
                                  service.isDailyPrice
                                );
                              }
                            }}
                            disabled={!isSelected || quantity <= 0}
                          >
                            -
                          </button>
                          <input
                            type="number"
                            className={`input w-16 text-center px-1 ${
                              isSelected
                                ? 'bg-white border-gray-300'
                                : 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed'
                            }`}
                            min={1}
                            max={service.maxQuantity}
                            value={quantity || ''}
                            placeholder="0"
                            disabled={!isSelected}
                            onChange={(e) => {
                              const value = parseInt(e.target.value);
                              if (!isNaN(value) && value >= 1 && value <= service.maxQuantity) {
                                updateServiceQuantity(
                                  service.id,
                                  value,
                                  priceOrDefault,
                                  service.isDailyPrice
                                );
                              }
                            }}
                            onBlur={(e) => {
                              const value = parseInt(e.target.value);
                              // If field is empty or NaN, set to minimum quantity (1)
                              if (!value || isNaN(value) || value < 1) {
                                updateServiceQuantity(
                                  service.id,
                                  1,
                                  priceOrDefault,
                                  service.isDailyPrice
                                );
                                return;
                              }
                              // Enforce maximum quantity validation
                              if (value > service.maxQuantity) {
                                updateServiceQuantity(
                                  service.id,
                                  service.maxQuantity,
                                  priceOrDefault,
                                  service.isDailyPrice
                                );
                              }
                            }}
                          />
                          <button
                            type="button"
                            className={`btn btn-sm btn-icon ${
                              quantity === 0
                                ? 'bg-green-600 text-white border-green-600 hover:bg-green-700'
                                : isSelected
                                  ? 'btn-light hover:bg-gray-200'
                                  : 'btn-light cursor-not-allowed'
                            }`}
                            onClick={() => {
                              if (quantity === 0) {
                                // First click sets quantity to 1
                                updateServiceQuantity(
                                  service.id,
                                  1,
                                  priceOrDefault,
                                  service.isDailyPrice
                                );
                              } else if (isSelected) {
                                const newQuantity = Math.min(service.maxQuantity, quantity + 1);
                                updateServiceQuantity(
                                  service.id,
                                  newQuantity,
                                  priceOrDefault,
                                  service.isDailyPrice
                                );
                              }
                            }}
                            disabled={isSelected && quantity >= service.maxQuantity}
                          >
                            +
                          </button>
                        </div>
                      </div>

                      {/* Remove Button */}
                      <div className="col-span-2 flex items-center justify-center">
                        {isSelected && (
                          <button
                            type="button"
                            onClick={() =>
                              updateServiceQuantity(
                                service.id,
                                0,
                                priceOrDefault,
                                service.isDailyPrice
                              )
                            }
                            className="btn btn-sm btn-icon btn-danger"
                            title={intl.formatMessage({
                              id: 'COMMON.REMOVE',
                              defaultMessage: 'Remove'
                            })}
                          >
                            <KeenIcon icon="trash" />
                          </button>
                        )}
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
      <div className="text-sm font-medium text-blue-600">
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
