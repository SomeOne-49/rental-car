import React, { Fragment, useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, KeenIcon } from '@/components';
import { FormattedMessage, useIntl } from 'react-intl';
import { useSnackbar } from 'notistack';
import {
  createRentalPolicy,
  CreateRentalPolicyRequest,
  getRentalPolicyById,
  updateRentalPolicy,
  UpdateRentalPolicyRequest
} from '@/api/reservations';
import { SaveIcon } from 'lucide-react';
import clsx from 'clsx';

interface PricingData {
  dailyMinimumPrice: number;
  dailyMaximumPrice: number;
  dailyKilometers: number;
  dailyExtraKilometersPrice: number;
  monthlyMinimumPrice: number;
  monthlyMaximumPrice: number;
  monthlyKilometers: number;
  monthlyExtraKilometersPrice: number;
  yearlyMinimumPrice: number;
  yearlyMaximumPrice: number;
  yearlyKilometers: number;
  yearlyExtraKilometersPrice: number;
}

interface CustomEvent extends PricingData {
  id: string;
  periodName: string;
  description: string;
  startDate: string;
  endDate: string;
  status: boolean;
}

const AddPricingPolicyPage = () => {
  const intl = useIntl();
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const { id } = useParams<{ id: string }>();
  const isEditMode = !!id;

  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Basic policy info
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [minimumRentalPeriod, setMinimumRentalPeriod] = useState(1);

  // Base pricing
  const [basePricing, setBasePricing] = useState<PricingData>({
    dailyMinimumPrice: 0,
    dailyMaximumPrice: 0,
    dailyKilometers: 0,
    dailyExtraKilometersPrice: 0,
    monthlyMinimumPrice: 0,
    monthlyMaximumPrice: 0,
    monthlyKilometers: 0,
    monthlyExtraKilometersPrice: 0,
    yearlyMinimumPrice: 0,
    yearlyMaximumPrice: 0,
    yearlyKilometers: 0,
    yearlyExtraKilometersPrice: 0
  });

  // Custom events
  const [customEvents, setCustomEvents] = useState<CustomEvent[]>([]);

  // Load existing policy for edit mode
  useEffect(() => {
    if (isEditMode && id) {
      setIsLoading(true);
      getRentalPolicyById(id)
        .then((policy: any) => {
          setName(policy.name);
          setDescription(policy.description);
          setMinimumRentalPeriod(policy.minimumRentalPeriod);

          setBasePricing({
            dailyMinimumPrice: policy.dailyMinimumPrice,
            dailyMaximumPrice: policy.dailyMaximumPrice,
            dailyKilometers: policy.dailyKilometers,
            dailyExtraKilometersPrice: policy.dailyExtraKilometersPrice,
            monthlyMinimumPrice: policy.monthlyMinimumPrice,
            monthlyMaximumPrice: policy.monthlyMaximumPrice,
            monthlyKilometers: policy.monthlyKilometers,
            monthlyExtraKilometersPrice: policy.monthlyExtraKilometersPrice,
            yearlyMinimumPrice: policy.yearlyMinimumPrice,
            yearlyMaximumPrice: policy.yearlyMaximumPrice,
            yearlyKilometers: policy.yearlyKilometers,
            yearlyExtraKilometersPrice: policy.yearlyExtraKilometersPrice
          });

          const events: CustomEvent[] = policy.pricings.map((pricing: any) => ({
            id: pricing.id,
            periodName: pricing.periodName,
            description: pricing.description,
            startDate: pricing.startDate,
            endDate: pricing.endDate,
            status: pricing.status,
            dailyMinimumPrice: pricing.dailyMinimumPrice,
            dailyMaximumPrice: pricing.dailyMaximumPrice,
            dailyKilometers: pricing.dailyKilometers,
            dailyExtraKilometersPrice: pricing.dailyExtraKilometersPrice,
            monthlyMinimumPrice: pricing.monthlyMinimumPrice,
            monthlyMaximumPrice: pricing.monthlyMaximumPrice,
            monthlyKilometers: pricing.monthlyKilometers,
            monthlyExtraKilometersPrice: pricing.monthlyExtraKilometersPrice,
            yearlyMinimumPrice: pricing.yearlyMinimumPrice,
            yearlyMaximumPrice: pricing.yearlyMaximumPrice,
            yearlyKilometers: pricing.yearlyKilometers,
            yearlyExtraKilometersPrice: pricing.yearlyExtraKilometersPrice
          }));
          setCustomEvents(events);
        })
        .catch((error: any) => {
          enqueueSnackbar(error.response.data.message, { variant: 'error' });
          navigate('/vehicles/pricing-policy');
        })
        .finally(() => setIsLoading(false));
    }
  }, [isEditMode, id]);

  const handleAddCustomEvent = () => {
    const newEvent: CustomEvent = {
      id: `temp-${Date.now()}`, // Temporary ID for new events
      periodName: '',
      description: '',
      startDate: '',
      endDate: '',
      status: true,
      ...basePricing
    };
    const newIndex = customEvents.length;
    setCustomEvents((prevEvents) => {
      const updatedEvents = [...prevEvents, newEvent];
      setTimeout(() => {
        const elem = document.getElementById(`event${newIndex}`);
        if (elem) {
          elem.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
      return updatedEvents;
    });
  };

  const handleUpdateCustomEvent = (index: number, field: keyof CustomEvent, value: any) => {
    const updatedEvents = [...customEvents];
    updatedEvents[index] = { ...updatedEvents[index], [field]: value };
    setCustomEvents(updatedEvents);
  };

  const handleRemoveCustomEvent = (index: number) => {
    setCustomEvents(customEvents.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      const policyData = {
        name,
        description,
        minimumRentalPeriod,
        ...basePricing,
        status: true,
        pricings: customEvents.map((event) => ({
          startDate: event.startDate,
          endDate: event.endDate,
          periodName: event.periodName,
          description: event.description,
          dailyMinimumPrice: event.dailyMinimumPrice,
          dailyMaximumPrice: event.dailyMaximumPrice,
          dailyKilometers: event.dailyKilometers,
          dailyExtraKilometersPrice: event.dailyExtraKilometersPrice,
          monthlyMinimumPrice: event.monthlyMinimumPrice,
          monthlyMaximumPrice: event.monthlyMaximumPrice,
          monthlyKilometers: event.monthlyKilometers,
          monthlyExtraKilometersPrice: event.monthlyExtraKilometersPrice,
          yearlyMinimumPrice: event.yearlyMinimumPrice,
          yearlyMaximumPrice: event.yearlyMaximumPrice,
          yearlyKilometers: event.yearlyKilometers,
          yearlyExtraKilometersPrice: event.yearlyExtraKilometersPrice,
          status: event.status
        }))
      };

      if (isEditMode && id) {
        await updateRentalPolicy({ id, ...policyData } as UpdateRentalPolicyRequest);
        enqueueSnackbar('Policy updated successfully', { variant: 'success' });
      } else {
        await createRentalPolicy(policyData as CreateRentalPolicyRequest);
        enqueueSnackbar('Policy created successfully', { variant: 'success' });
      }

      navigate('/vehicles/pricing-policy');
    } catch (error: any) {
      enqueueSnackbar(error.response.data.message, { variant: 'error' });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <Container>
        <div className="flex justify-center items-center min-h-96">
          <span>Loading...</span>
        </div>
      </Container>
    );
  }

  return (
    <Fragment>
      <Container>
        <form onSubmit={handleSubmit} className="grid gap-5 lg:gap-7.5">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-xl text-gray-800">
                <FormattedMessage
                  id={isEditMode ? 'PRICING_POLICY.EDIT.TITLE' : 'PRICING_POLICY.ADD.TITLE'}
                  defaultMessage={isEditMode ? 'Edit Pricing Policy' : 'Add Pricing Policy'}
                />
              </h3>
              <div className="text-sm text-gray-600 mt-1">
                <FormattedMessage id="COMMON.DASHBOARD" defaultMessage="Dashboard" /> /
                <FormattedMessage
                  id="PRICING_POLICY.PAGE.TITLE"
                  defaultMessage="Pricing Policy"
                />{' '}
                /
                <FormattedMessage
                  id={
                    isEditMode ? 'PRICING_POLICY.EDIT.BREADCRUMB' : 'PRICING_POLICY.ADD.BREADCRUMB'
                  }
                  defaultMessage={isEditMode ? 'Edit Pricing' : 'Add Pricing'}
                />
              </div>
            </div>
            <div className="flex gap-3">
              {/* Add Custom Event Button */}
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={handleAddCustomEvent}
                  className="bg-blue-50 text-blue-600 border-2 border-dashed border-blue-300 px-4 py-2 rounded-lg font-medium hover:bg-blue-100 flex items-center gap-2"
                >
                  <KeenIcon icon="plus" className="w-5 h-5" />
                  <FormattedMessage
                    id="PRICING_POLICY.FORM.ADD_CUSTOM_EVENT"
                    defaultMessage="Add Custom Event"
                  />
                </button>
              </div>
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="text-red-700 hover:text-white border bg-red-100 border-red-700 hover:bg-red-800 focus:ring-4 focus:outline-none focus:ring-red-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center me-2 dark:border-red-500 dark:text-red-500 dark:hover:text-white dark:hover:bg-red-600 dark:focus:ring-red-900"
              >
                <FormattedMessage id="COMMON.DISCARD" defaultMessage="Discard" />
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className={clsx(
                  'px-4 py-2 bg-success text-white rounded-lg transition-all duration-300 ease-in-out flex items-center justify-center gap-3',
                  { 'w-32': isSaving, 'w-auto': !isSaving }
                )}
              >
                {isSaving && <KeenIcon icon="loading" className="animate-spin w-4 h-4" />}
                <FormattedMessage id="COMMON.SAVE" defaultMessage="Save" />
              </button>
            </div>
          </div>

          {/* Basic Information */}
          <div className="card max-w-5xl mx-auto">
            <div className="card-header">
              <h3 className="card-title">
                <FormattedMessage
                  id="PRICING_POLICY.FORM.BASIC_INFO"
                  defaultMessage="Basic Information"
                />
              </h3>
            </div>
            <div className="card-body grid gap-5">
              <div className="grid lg:grid-cols-3 gap-5">
                <div className="grid gap-2.5">
                  <label className="form-label">
                    <FormattedMessage id="PRICING_POLICY.FORM.NAME" defaultMessage="Policy Name" />
                    <span className="text-red-500 ml-1">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    className="input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={intl.formatMessage({
                      id: 'PRICING_POLICY.FORM.NAME.PLACEHOLDER',
                      defaultMessage: 'Enter policy name'
                    })}
                  />
                </div>
                <div className="grid gap-2.5">
                  <label className="form-label">
                    <FormattedMessage
                      id="PRICING_POLICY.FORM.MIN_RENTAL_PERIOD"
                      defaultMessage="Minimum Rental Period"
                    />
                    <span className="text-red-500 ml-1">*</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      required
                      min="1"
                      className="input flex-1"
                      value={minimumRentalPeriod}
                      onChange={(e) => setMinimumRentalPeriod(parseInt(e.target.value) || 1)}
                    />
                    <span className="text-gray-600 text-sm">
                      <FormattedMessage id="PRICING_POLICY.FORM.DAY" defaultMessage="Day" />
                    </span>
                  </div>
                </div>
              </div>
              <div className="grid gap-2.5">
                <label className="form-label">
                  <FormattedMessage
                    id="PRICING_POLICY.FORM.DESCRIPTION"
                    defaultMessage="Description"
                  />
                </label>
                <textarea
                  className="input min-h-20 py-2"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={intl.formatMessage({
                    id: 'PRICING_POLICY.FORM.DESCRIPTION.PLACEHOLDER',
                    defaultMessage: 'Enter policy description'
                  })}
                />
              </div>
            </div>
            {/* Base Pricing Sections */}
            {['daily', 'monthly', 'yearly'].map((period) => (
              <div key={period}>
                <div className="card-header">
                  <h3 className="card-title">
                    <FormattedMessage
                      id={`PRICING_POLICY.FORM.${period.toUpperCase()}_RENTAL_PRICE`}
                      defaultMessage={`${period.charAt(0).toUpperCase() + period.slice(1)} Rental Price`}
                    />
                  </h3>
                </div>
                <div className="card-body">
                  <div className="grid lg:grid-cols-4 gap-5">
                    <div className="grid gap-2.5">
                      <label className="form-label">
                        <FormattedMessage
                          id="PRICING_POLICY.FORM.MINIMUM"
                          defaultMessage="Minimum"
                        />
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          className="input flex-1"
                          value={basePricing[`${period}MinimumPrice` as keyof PricingData]}
                          onChange={(e) =>
                            setBasePricing((prev) => ({
                              ...prev,
                              [`${period}MinimumPrice`]: parseFloat(e.target.value) || 0
                            }))
                          }
                        />
                        <span className="text-gray-600">$</span>
                      </div>
                    </div>
                    <div className="grid gap-2.5">
                      <label className="form-label">
                        <FormattedMessage
                          id="PRICING_POLICY.FORM.MAXIMUM"
                          defaultMessage="Maximum"
                        />
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          className="input flex-1"
                          value={basePricing[`${period}MaximumPrice` as keyof PricingData]}
                          onChange={(e) =>
                            setBasePricing((prev) => ({
                              ...prev,
                              [`${period}MaximumPrice`]: parseFloat(e.target.value) || 0
                            }))
                          }
                        />
                        <span className="text-gray-600">$</span>
                      </div>
                    </div>
                    <div className="grid gap-2.5">
                      <label className="form-label">
                        <FormattedMessage
                          id="PRICING_POLICY.FORM.KILOMETERS_PER_DAY"
                          defaultMessage="Kilometers Per Day"
                        />
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min="0"
                          className="input flex-1"
                          value={basePricing[`${period}Kilometers` as keyof PricingData]}
                          onChange={(e) =>
                            setBasePricing((prev) => ({
                              ...prev,
                              [`${period}Kilometers`]: parseFloat(e.target.value) || 0
                            }))
                          }
                        />
                        <span className="text-gray-600">KM</span>
                      </div>
                    </div>
                    <div className="grid gap-2.5">
                      <label className="form-label">
                        <FormattedMessage
                          id="PRICING_POLICY.FORM.EXTRA_KILO_PRICE"
                          defaultMessage="Extra kilo price"
                        />
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          className="input flex-1"
                          value={basePricing[`${period}ExtraKilometersPrice` as keyof PricingData]}
                          onChange={(e) =>
                            setBasePricing((prev) => ({
                              ...prev,
                              [`${period}ExtraKilometersPrice`]: parseFloat(e.target.value) || 0
                            }))
                          }
                        />
                        <span className="text-gray-600">$</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Custom Events */}
          {customEvents.map((event, index) => (
            <div key={event.id} className="card border-2 border-blue-200" id={'event' + index}>
              <div className="card-header flex justify-between items-center">
                <h3 className="card-title">
                  <FormattedMessage id="PRICING_POLICY.FORM.CUSTOM_EVENT" defaultMessage="Event" />{' '}
                  {index + 1}
                </h3>
                <button
                  type="button"
                  onClick={() => handleRemoveCustomEvent(index)}
                  className="text-red-600 hover:text-red-700 p-1"
                >
                  <KeenIcon icon="trash" className="w-4 h-4" />
                </button>
              </div>
              <div className="card-body grid gap-5">
                {/* Event Info */}
                <div className="grid lg:grid-cols-4 gap-5">
                  <div className="grid gap-2.5">
                    <label className="form-label">
                      <FormattedMessage
                        id="PRICING_POLICY.FORM.EVENT_NAME"
                        defaultMessage="Event Name"
                      />
                      <span className="text-red-500 ml-1">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      className="input"
                      value={event.periodName}
                      onChange={(e) => handleUpdateCustomEvent(index, 'periodName', e.target.value)}
                    />
                  </div>
                  <div className="grid gap-2.5">
                    <label className="form-label">
                      <FormattedMessage
                        id="PRICING_POLICY.FORM.START_DATE"
                        defaultMessage="Start Date"
                      />
                      <span className="text-red-500 ml-1">*</span>
                    </label>
                    <input
                      type="date"
                      required
                      className="input"
                      value={event.startDate}
                      onChange={(e) => handleUpdateCustomEvent(index, 'startDate', e.target.value)}
                    />
                  </div>
                  <div className="grid gap-2.5">
                    <label className="form-label">
                      <FormattedMessage
                        id="PRICING_POLICY.FORM.END_DATE"
                        defaultMessage="End Date"
                      />
                      <span className="text-red-500 ml-1">*</span>
                    </label>
                    <input
                      type="date"
                      required
                      className="input"
                      value={event.endDate}
                      onChange={(e) => handleUpdateCustomEvent(index, 'endDate', e.target.value)}
                    />
                  </div>
                </div>
                <div className="grid gap-2.5">
                  <label className="form-label">
                    <FormattedMessage
                      id="PRICING_POLICY.FORM.EVENT_DESCRIPTION"
                      defaultMessage="Event Description"
                    />
                  </label>
                  <textarea
                    className="input min-h-16"
                    rows={2}
                    value={event.description}
                    onChange={(e) => handleUpdateCustomEvent(index, 'description', e.target.value)}
                  />
                </div>

                {/* Event Pricing */}
                {['daily', 'monthly', 'yearly'].map((period) => (
                  <div key={period} className="border-t pt-5">
                    <h4 className="text-lg font-medium text-gray-800 mb-4">
                      <FormattedMessage
                        id={`PRICING_POLICY.FORM.${period.toUpperCase()}_RENTAL_PRICE`}
                        defaultMessage={`${period.charAt(0).toUpperCase() + period.slice(1)} Rental Price`}
                      />
                    </h4>
                    <div className="grid lg:grid-cols-4 gap-5">
                      <div className="grid gap-2.5">
                        <label className="form-label">
                          <FormattedMessage
                            id="PRICING_POLICY.FORM.MINIMUM"
                            defaultMessage="Minimum"
                          />
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            className="input flex-1"
                            value={event[`${period}MinimumPrice` as keyof CustomEvent] as number}
                            onChange={(e) =>
                              handleUpdateCustomEvent(
                                index,
                                `${period}MinimumPrice` as keyof CustomEvent,
                                parseFloat(e.target.value) || 0
                              )
                            }
                          />
                          <span className="text-gray-600">$</span>
                        </div>
                      </div>
                      <div className="grid gap-2.5">
                        <label className="form-label">
                          <FormattedMessage
                            id="PRICING_POLICY.FORM.MAXIMUM"
                            defaultMessage="Maximum"
                          />
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            className="input flex-1"
                            value={event[`${period}MaximumPrice` as keyof CustomEvent] as number}
                            onChange={(e) =>
                              handleUpdateCustomEvent(
                                index,
                                `${period}MaximumPrice` as keyof CustomEvent,
                                parseFloat(e.target.value) || 0
                              )
                            }
                          />
                          <span className="text-gray-600">$</span>
                        </div>
                      </div>
                      <div className="grid gap-2.5">
                        <label className="form-label">
                          <FormattedMessage
                            id="PRICING_POLICY.FORM.KILOMETERS_PER_DAY"
                            defaultMessage="Kilometers Per Day"
                          />
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min="0"
                            className="input flex-1"
                            value={event[`${period}Kilometers` as keyof CustomEvent] as number}
                            onChange={(e) =>
                              handleUpdateCustomEvent(
                                index,
                                `${period}Kilometers` as keyof CustomEvent,
                                parseFloat(e.target.value) || 0
                              )
                            }
                          />
                          <span className="text-gray-600">KM</span>
                        </div>
                      </div>
                      <div className="grid gap-2.5">
                        <label className="form-label">
                          <FormattedMessage
                            id="PRICING_POLICY.FORM.EXTRA_KILO_PRICE"
                            defaultMessage="Extra kilo price"
                          />
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            className="input flex-1"
                            value={
                              event[`${period}ExtraKilometersPrice` as keyof CustomEvent] as number
                            }
                            onChange={(e) =>
                              handleUpdateCustomEvent(
                                index,
                                `${period}ExtraKilometersPrice` as keyof CustomEvent,
                                parseFloat(e.target.value) || 0
                              )
                            }
                          />
                          <span className="text-gray-600">$</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </form>
      </Container>
    </Fragment>
  );
};

export { AddPricingPolicyPage };
