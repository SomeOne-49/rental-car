import { ResponseModel } from '@/api';
import { deleteRentalPolicy, getRentalPolicies, RentalPolicy } from '@/api/reservations';
import {
  DataGrid,
  KeenIcon,
  Menu,
  MenuIcon,
  MenuItem,
  MenuLink,
  MenuSub,
  MenuTitle,
  MenuToggle
} from '@/components';
import DebouncedSearchInput from '@/components/DebouncedInputField.tsx';
import { toAbsoluteUrl } from '@/utils';
import { ColumnDef } from '@tanstack/react-table';
import { useDialogs } from '@toolpad/core/useDialogs';
import axios, { AxiosError } from 'axios';
import { enqueueSnackbar } from 'notistack';
import React, { useCallback, useMemo, useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { Link } from 'react-router-dom';
import { VehicleLinkingModal } from './vehicle-linking';
import RoleComponent from '@/components/RoleComponent';

const PricingPolicyList = () => {
  const intl = useIntl();
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const dialogs = useDialogs();

  // Vehicle Linking Modal state
  const [selectedPolicyForLinking, setSelectedPolicyForLinking] = useState<RentalPolicy | null>(
    null
  );

  const handleDelete = useCallback(
    async (id: string) => {
      if (
        !(await dialogs.confirm(
          intl.formatMessage({
            id: 'PRICING_POLICY.DELETE.MODAL_MESSAGE',
            defaultMessage:
              'Are you sure you want to delete this service? This action cannot be undone.'
          }),
          {
            title: intl.formatMessage({
              id: 'PRICING_POLICY.DELETE.MODAL_TITLE',
              defaultMessage: 'Delete Service'
            }),
            okText: intl.formatMessage({ id: 'COMMON.DELETE' }),
            cancelText: intl.formatMessage({ id: 'COMMON.CANCEL' })
          }
        ))
      ) {
        return;
      }

      try {
        const response = await deleteRentalPolicy(id);
        enqueueSnackbar(
          response.message ||
            intl.formatMessage({
              id: 'ADDITIONAL_SERVICES.DELETE_SUCCESS',
              defaultMessage: 'Service deleted successfully'
            }),
          { variant: 'success' }
        );

        // Trigger data refresh
        setRefreshTrigger((prev) => prev + 1);
      } catch (error) {
        if (axios.isAxiosError(error)) {
          const axiosError = error as AxiosError<ResponseModel<never>>;
          enqueueSnackbar(
            axiosError.response?.data.message ||
              intl.formatMessage({
                id: 'ADDITIONAL_SERVICES.DELETE_ERROR',
                defaultMessage: 'Error deleting service'
              }),
            { variant: 'error' }
          );
        } else {
          enqueueSnackbar(intl.formatMessage({ id: 'SNACKBAR.DEFAULT_ERROR' }), {
            variant: 'error'
          });
        }
      }
    },
    [dialogs, enqueueSnackbar, intl]
  );

  const columns = useMemo<ColumnDef<RentalPolicy>[]>(
    () => [
      {
        accessorFn: (row) => row.name,
        id: 'name',
        header: () => (
          <FormattedMessage id="PRICING_POLICY.TABLE.NAME" defaultMessage="Policy Name" />
        ),
        enableSorting: true,
        cell: (info) => (
          <div className="flex flex-col">
            <span className="text-gray-800 font-medium">{info.row.original.name}</span>
            <span className="text-gray-600 text-sm">{info.row.original.description}</span>
          </div>
        ),
        meta: {
          className: 'min-w-64'
        }
      },
      {
        accessorFn: (row) => row.minimumRentalPeriod,
        id: 'minimumRentalPeriod',
        header: () => (
          <FormattedMessage
            id="PRICING_POLICY.TABLE.MIN_RENTAL_PERIOD"
            defaultMessage="Minimum Rental Period"
          />
        ),
        enableSorting: true,
        cell: (info) => (
          <div className="flex items-center gap-1">
            <span className="text-gray-800 font-medium">
              {info.row.original.minimumRentalPeriod}
            </span>
            <span className="text-gray-600 text-sm">
              <FormattedMessage id="PRICING_POLICY.FORM.DAY" defaultMessage="Day" />
            </span>
          </div>
        ),
        meta: {
          className: 'min-w-32'
        }
      },
      {
        accessorFn: (row) => row.dailyMinimumPrice,
        id: 'dailyMinPrice',
        header: () => (
          <FormattedMessage
            id="PRICING_POLICY.TABLE.DAILY_MIN_PRICE"
            defaultMessage="Daily Min Price"
          />
        ),
        enableSorting: true,
        cell: (info) => (
          <div className="flex items-center gap-1">
            <span className="text-gray-600">$</span>
            <span className="text-gray-800 font-medium">
              {new Intl.NumberFormat('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
              }).format(info.row.original.dailyMinimumPrice)}
            </span>
          </div>
        ),
        meta: {
          className: 'min-w-32'
        }
      },
      {
        accessorFn: (row) => row.dailyMaximumPrice,
        id: 'dailyMaxPrice',
        header: () => (
          <FormattedMessage
            id="PRICING_POLICY.TABLE.DAILY_MAX_PRICE"
            defaultMessage="Daily Max Price"
          />
        ),
        enableSorting: true,
        cell: (info) => (
          <div className="flex items-center gap-1">
            <span className="text-gray-600">$</span>
            <span className="text-gray-800 font-medium">
              {new Intl.NumberFormat('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
              }).format(info.row.original.dailyMaximumPrice)}
            </span>
          </div>
        ),
        meta: {
          className: 'min-w-32'
        }
      },
      {
        accessorFn: (row) => row.dailyKilometers,
        id: 'dailyKilometers',
        header: () => (
          <FormattedMessage
            id="PRICING_POLICY.TABLE.DAILY_KILOMETERS"
            defaultMessage="Daily Kilometers"
          />
        ),
        enableSorting: true,
        cell: (info) => (
          <div className="flex items-center gap-1">
            <span className="text-gray-800 font-medium">{info.row.original.dailyKilometers}</span>
            <span className="text-gray-600 text-sm">KM</span>
          </div>
        ),
        meta: {
          className: 'min-w-32'
        }
      },
      {
        accessorFn: (row) => row.dailyExtraKilometersPrice,
        id: 'dailyExtraKmPrice',
        header: () => (
          <FormattedMessage
            id="PRICING_POLICY.TABLE.DAILY_EXTRA_KM_PRICE"
            defaultMessage="Extra KM Price"
          />
        ),
        enableSorting: true,
        cell: (info) => (
          <div className="flex items-center gap-1">
            <span className="text-gray-600">$</span>
            <span className="text-gray-800 font-medium">
              {new Intl.NumberFormat('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
              }).format(info.row.original.dailyExtraKilometersPrice)}
            </span>
          </div>
        ),
        meta: {
          className: 'min-w-32'
        }
      },
      {
        id: 'actions',
        header: () => <FormattedMessage id="COMMON.ACTIONS" defaultMessage="Actions" />,
        enableSorting: false,
        cell: (info) => (
          <div className="flex gap-3 w-fit">
            <button
              onClick={() => setSelectedPolicyForLinking(info.row.original)}
              className="grid place-content-center bg-indigo-50 text-indigo-600 rounded-full hover:bg-indigo-100 transition-colors text-sm font-medium size-7.5"
            >
              <KeenIcon icon="car" className="w-4 h-4" />
            </button>
            <RoleComponent role={['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'RENTCAR_COMPANY']}>
              <Link
                to={`/vehicles/pricing-policy/edit/${info.row.original.id}`}
                className="size-7.5"
              >
                <img
                  src={toAbsoluteUrl('/media/icons/edit.svg')}
                  alt={intl.formatMessage({ id: 'COMMON.EDIT' })}
                />
              </Link>
            </RoleComponent>
            <RoleComponent role={['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'RENTCAR_COMPANY']}>
              <Menu>
                <MenuItem toggle="dropdown" trigger="click">
                  <MenuToggle>
                    <KeenIcon className="text-xl" icon="dots-vertical" />
                  </MenuToggle>
                  <MenuSub className="menu-default">
                    <MenuItem onClick={() => handleDelete(info.row.original.id)}>
                      <MenuLink>
                        <MenuIcon>
                          <img
                            src={toAbsoluteUrl('/media/icons/delete-light.svg')}
                            alt={intl.formatMessage({ id: 'COMMON.DELETE' })}
                          />
                        </MenuIcon>
                        <MenuTitle>
                          <FormattedMessage id="COMMON.DELETE" />
                        </MenuTitle>
                      </MenuLink>
                    </MenuItem>
                  </MenuSub>
                </MenuItem>
              </Menu>
            </RoleComponent>
          </div>
        ),
        meta: {
          className: 'min-w-24'
        }
      }
    ],
    [intl, handleDelete, setSelectedPolicyForLinking]
  );

  const filters = useMemo(
    () => (searchQuery.trim().length > 2 ? [{ id: '__any', value: searchQuery }] : []),
    [searchQuery]
  );

  const onFetchData = useCallback((params: any) => getRentalPolicies(params), []);

  return (
    <>
      <div className="card">
        <div className="flex items-center justify-between p-6">
          <h2 className="text-xl font-semibold text-gray-800">
            <FormattedMessage
              id="PRICING_POLICY.LIST.TITLE"
              defaultMessage="Pricing Policies List"
            />
          </h2>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <KeenIcon style="duotone" icon="magnifier" />
            </div>
            <div className="flex gap-5 items-center">
              <DebouncedSearchInput
                type="search"
                className="w-64 pl-10 pr-4 py-2 input text-sm border rounded-lg focus:outline-none focus:ring-1 focus:ring-info focus:border-info"
                placeholder={intl.formatMessage({ id: 'COMMON.SEARCH' })}
                onDebounce={setSearchQuery}
              />
              <RoleComponent role={['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'RENTCAR_COMPANY']}>
                <Link
                  to="/vehicles/pricing-policy/add"
                  className="bg-green-600 hover:bg-green-700 text-white px-6 w-40 py-2 rounded-lg font-medium text-sm text-center"
                >
                  <FormattedMessage id="COMMON.ADD" defaultMessage="Add" />
                </Link>
              </RoleComponent>
            </div>
          </div>
        </div>

        <DataGrid
          key={refreshTrigger}
          data={[]}
          columns={columns}
          serverSide={true}
          onFetchData={onFetchData}
          filters={filters}
        />
      </div>

      {/* Vehicle Linking Modal */}
      {selectedPolicyForLinking && (
        <VehicleLinkingModal
          open={!!selectedPolicyForLinking}
          rentalPolicyId={selectedPolicyForLinking.id}
          policyName={selectedPolicyForLinking.name}
          onClose={() => setSelectedPolicyForLinking(null)}
          onSuccess={() => {
            setRefreshTrigger((prev) => prev + 1);
            setSelectedPolicyForLinking(null);
          }}
        />
      )}
    </>
  );
};

export { PricingPolicyList };
