import React, { useCallback, useEffect, useState } from 'react';
import { KeenIcon } from '@/components';
import DebouncedSearchInput from '@/components/DebouncedInputField.tsx';
import { AutoSizer, InfiniteLoader, List } from 'react-virtualized';
import { FormattedMessage, useIntl } from 'react-intl';
import { enqueueSnackbar } from 'notistack';
import { Paginated } from '@/api/common';
import { CarPlate } from '@/pages/dashboards/blocks/CarPlate';
import { CircularProgress } from '@mui/material';
import {
  getLinkedVehicles,
  getUnlinkedVehicles,
  linkVehiclesToPolicy,
  unlinkVehiclesFromPolicy,
  VehicleDto
} from '@/api/cars';

interface VehicleLinkingProps {
  rentalPolicyId: string;
  onClose?: () => void;
  onSuccess?: () => void;
}

const VehicleLinking = ({ rentalPolicyId, onClose, onSuccess }: VehicleLinkingProps) => {
  const intl = useIntl();

  // Search states
  const [linkedVehiclesSearch, setLinkedVehiclesSearch] = useState<string>('');
  const [unlinkedVehiclesSearch, setUnlinkedVehiclesSearch] = useState<string>('');

  // Vehicle data states
  const [linkedVehicles, setLinkedVehicles] = useState<Paginated<VehicleDto>>();
  const [unlinkedVehicles, setUnlinkedVehicles] = useState<Paginated<VehicleDto>>();

  // Pagination tracking
  const [lastLinkedVehicles, setLastLinkedVehicles] = useState(10);
  const [lastUnlinkedVehicles, setLastUnlinkedVehicles] = useState(10);

  // Selection tracking
  const [vehiclesToLink, setVehiclesToLink] = useState<string[]>([]);
  const [vehiclesToUnlink, setVehiclesToUnlink] = useState<string[]>([]);

  // Loading states
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch linked vehicles
  const getLinkedVehiclesCB = useCallback(
    async (
      rentalPolicyId: string,
      offset: number,
      size: number,
      search: string
    ): Promise<Paginated<VehicleDto>> => {
      try {
        const response = await getLinkedVehicles({
          rentalPolicyId,
          search,
          page: 0,
          size,
          offset,
          sort: 'createdAt,desc'
        });

        return response;
      } catch (error) {
        console.error('Error fetching linked vehicles:', error);
        enqueueSnackbar(intl.formatMessage({ id: 'COMMON.ERROR' }), { variant: 'error' });
        return { data: [], totalCount: 0 };
      }
    },
    [intl]
  );

  // Fetch unlinked vehicles
  const getUnlinkedVehiclesCB = useCallback(
    async (offset: number, size: number, search: string): Promise<Paginated<VehicleDto>> => {
      try {
        const response = await getUnlinkedVehicles({
          rentalPolicyId,
          search,
          page: 0,
          size,
          offset,
          sort: 'createdAt,desc'
        });

        return response;
      } catch (error) {
        console.error('Error fetching unlinked vehicles:', error);
        enqueueSnackbar(intl.formatMessage({ id: 'COMMON.ERROR' }), { variant: 'error' });
        return { data: [], totalCount: 0 };
      }
    },
    [intl, rentalPolicyId]
  );

  // Load initial data
  useEffect(() => {
    getUnlinkedVehiclesCB(0, 10, unlinkedVehiclesSearch).then(setUnlinkedVehicles);
  }, [getUnlinkedVehiclesCB, unlinkedVehiclesSearch]);

  useEffect(() => {
    getLinkedVehiclesCB(rentalPolicyId, 0, 10, linkedVehiclesSearch).then(setLinkedVehicles);
  }, [getLinkedVehiclesCB, linkedVehiclesSearch, rentalPolicyId]);

  // Update data function
  const update = useCallback(() => {
    getUnlinkedVehiclesCB(0, lastUnlinkedVehicles, unlinkedVehiclesSearch).then(
      setUnlinkedVehicles
    );
    getLinkedVehiclesCB(rentalPolicyId, 0, lastLinkedVehicles, linkedVehiclesSearch).then(
      setLinkedVehicles
    );
  }, [
    getUnlinkedVehiclesCB,
    lastUnlinkedVehicles,
    unlinkedVehiclesSearch,
    getLinkedVehiclesCB,
    rentalPolicyId,
    lastLinkedVehicles,
    linkedVehiclesSearch
  ]);

  // Toggle vehicle selection for linking
  const toggleLinkVehicle = useCallback((vehicleId: string) => {
    setVehiclesToLink((prev) => {
      if (prev.includes(vehicleId)) {
        return prev.filter((id) => id !== vehicleId);
      } else {
        return [...prev, vehicleId];
      }
    });
  }, []);

  // Toggle vehicle selection for unlinking
  const toggleUnlinkVehicle = useCallback((vehicleId: string) => {
    setVehiclesToUnlink((prev) => {
      if (prev.includes(vehicleId)) {
        return prev.filter((id) => id !== vehicleId);
      } else {
        return [...prev, vehicleId];
      }
    });
  }, []);

  // Save changes
  const handleSaveChanges = async () => {
    setIsSubmitting(true);
    try {
      let res1, res2;

      // Link vehicles
      if (vehiclesToLink.length > 0) {
        res1 = await linkVehiclesToPolicy(rentalPolicyId, vehiclesToLink);
      }

      // Unlink vehicles
      if (vehiclesToUnlink.length > 0) {
        res2 = await unlinkVehiclesFromPolicy(rentalPolicyId, vehiclesToUnlink);
      }

      // Show success messages
      const r1Msg = res1?.message;
      const r2Msg = res2?.message;

      if (r1Msg || r2Msg) {
        const msgsEqual = r1Msg === r2Msg;
        if (msgsEqual) {
          enqueueSnackbar(r1Msg, { variant: 'success' });
        } else {
          if (r1Msg) {
            enqueueSnackbar(r1Msg, { variant: 'success' });
          }
          if (r2Msg) {
            enqueueSnackbar(r2Msg, { variant: 'success' });
          }
        }
      }

      // Reset selections
      setVehiclesToLink([]);
      setVehiclesToUnlink([]);

      // Update the vehicle lists
      update();

      onSuccess?.();
    } catch (error) {
      console.error('Error saving changes:', error);
      enqueueSnackbar(intl.formatMessage({ id: 'COMMON.ERROR' }), { variant: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Cancel selection
  const handleCancelSelection = () => {
    setVehiclesToLink([]);
    setVehiclesToUnlink([]);
    onClose?.();
  };

  // Render vehicle item
  const renderVehicleItem = useCallback(
    (vehicle: VehicleDto, isLinked: boolean) => {
      const isSelected = isLinked
        ? vehiclesToUnlink.includes(vehicle.vehicleId)
        : vehiclesToLink.includes(vehicle.vehicleId);

      const toggleAction = isLinked ? toggleUnlinkVehicle : toggleLinkVehicle;
      const icon = isLinked ? (isSelected ? 'check' : 'minus') : isSelected ? 'check' : 'plus';
      const buttonClass = isLinked
        ? isSelected
          ? 'btn-warning'
          : 'btn-outline btn-warning'
        : isSelected
          ? 'btn-success'
          : 'btn-outline btn-success';

      return (
        <div
          key={vehicle.vehicleId}
          className="flex items-center justify-between p-3 border-b hover:bg-gray-50 dark:hover:bg-gray-100"
        >
          <div className="flex items-center gap-3 flex-1">
            <div className="flex flex-col">
              <div className="flex items-center gap-2 mb-2">
                <CarPlate plate={vehicle.plate} />
              </div>
              <span className="text-sm text-gray-600">ID: {vehicle.deviceIdent}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              className={`btn btn-sm ${buttonClass}`}
              onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                toggleAction(vehicle.vehicleId);
                e.currentTarget.blur();
              }}
            >
              <KeenIcon icon={icon} />
            </button>
          </div>
        </div>
      );
    },
    [vehiclesToLink, vehiclesToUnlink, toggleLinkVehicle, toggleUnlinkVehicle]
  );

  // Infinite scroll helpers
  const isLinkedRowLoaded = useCallback(
    ({ index }: { index: number }) => {
      return !!linkedVehicles?.data[index];
    },
    [linkedVehicles]
  );

  const isUnlinkedRowLoaded = useCallback(
    ({ index }: { index: number }) => {
      return !!unlinkedVehicles?.data[index];
    },
    [unlinkedVehicles]
  );

  const loadMoreLinkedRows = useCallback(
    ({ startIndex, stopIndex }: { startIndex: number; stopIndex: number }) => {
      const newSize = stopIndex + 1;
      setLastLinkedVehicles(newSize);
      return getLinkedVehiclesCB(rentalPolicyId, 0, newSize, linkedVehiclesSearch).then(
        setLinkedVehicles
      );
    },
    [getLinkedVehiclesCB, rentalPolicyId, linkedVehiclesSearch]
  );

  const loadMoreUnlinkedRows = useCallback(
    ({ startIndex, stopIndex }: { startIndex: number; stopIndex: number }) => {
      const newSize = stopIndex + 1;
      setLastUnlinkedVehicles(newSize);
      return getUnlinkedVehiclesCB(0, newSize, unlinkedVehiclesSearch).then(setUnlinkedVehicles);
    },
    [getUnlinkedVehiclesCB, unlinkedVehiclesSearch]
  );

  return (
    <div className="flex flex-col h-full">
      {/* Two-column layout */}
      <div className="flex-1 grid grid-cols-2 gap-4 mb-4">
        {/* Unlinked Vehicles */}
        <div className="flex flex-col card p-4">
          <div className="mb-3">
            <h3 className="text-lg font-semibold mb-2 flex justify-between items-center">
              <FormattedMessage
                id="VEHICLE_LINKING.UNLINKED_VEHICLES"
                defaultMessage="Unlinked Vehicles"
              />
              <span className="ml-2 text-sm text-gray-500">
                ({unlinkedVehicles?.totalCount || 0})
              </span>
            </h3>
            <DebouncedSearchInput
              className="input"
              placeholder={intl.formatMessage({ id: 'COMMON.SEARCH' })}
              onDebounce={setUnlinkedVehiclesSearch}
            />
          </div>

          {vehiclesToLink.length > 0 && (
            <div className="text-xs text-success font-semibold text-nowrap text-center pt-2 pb-4">
              {vehiclesToLink.length} <FormattedMessage id="COMMON.SELECTED" />
            </div>
          )}

          <div className="flex-1 border rounded-lg">
            {unlinkedVehicles ? (
              <AutoSizer>
                {({ height, width }) => (
                  <InfiniteLoader
                    isRowLoaded={isUnlinkedRowLoaded}
                    loadMoreRows={loadMoreUnlinkedRows}
                    rowCount={unlinkedVehicles.totalCount}
                  >
                    {({ onRowsRendered, registerChild }) => (
                      <List
                        ref={registerChild}
                        height={height}
                        width={width}
                        rowCount={unlinkedVehicles.data.length}
                        rowHeight={92}
                        rowRenderer={({ index, key, style }) => {
                          const vehicle = unlinkedVehicles.data[index];
                          return (
                            <div key={key} style={style}>
                              {vehicle ? (
                                renderVehicleItem(vehicle, false)
                              ) : (
                                <div className="p-3">Loading...</div>
                              )}
                            </div>
                          );
                        }}
                        onRowsRendered={onRowsRendered}
                      />
                    )}
                  </InfiniteLoader>
                )}
              </AutoSizer>
            ) : (
              <div className="flex justify-center items-center h-full">
                <CircularProgress />
              </div>
            )}
          </div>
        </div>
        {/* Linked Vehicles */}
        <div className="flex flex-col card p-4">
          <div className="mb-3">
            <h3 className="text-lg font-semibold mb-2 flex justify-between items-center">
              <FormattedMessage
                id="VEHICLE_LINKING.LINKED_VEHICLES"
                defaultMessage="Linked Vehicles"
              />
              <span className="ml-2 text-sm text-gray-500">
                ({linkedVehicles?.totalCount || 0})
              </span>
            </h3>
            <DebouncedSearchInput
              className="input"
              placeholder={intl.formatMessage({ id: 'COMMON.SEARCH' })}
              onDebounce={setLinkedVehiclesSearch}
            />
          </div>

          {vehiclesToUnlink.length > 0 && (
            <div className="text-xs text-warning font-semibold text-nowrap text-center pt-2 pb-4">
              {vehiclesToUnlink.length} <FormattedMessage id="COMMON.SELECTED" />
            </div>
          )}

          <div className="flex-1 border rounded-lg">
            {linkedVehicles ? (
              <AutoSizer>
                {({ height, width }) => (
                  <InfiniteLoader
                    isRowLoaded={isLinkedRowLoaded}
                    loadMoreRows={loadMoreLinkedRows}
                    rowCount={linkedVehicles.totalCount}
                  >
                    {({ onRowsRendered, registerChild }) => (
                      <List
                        ref={registerChild}
                        height={height}
                        width={width}
                        rowCount={linkedVehicles.data.length}
                        rowHeight={92}
                        rowRenderer={({ index, key, style }) => {
                          const vehicle = linkedVehicles.data[index];
                          return (
                            <div key={key} style={style}>
                              {vehicle ? (
                                renderVehicleItem(vehicle, true)
                              ) : (
                                <div className="p-3">Loading...</div>
                              )}
                            </div>
                          );
                        }}
                        onRowsRendered={onRowsRendered}
                      />
                    )}
                  </InfiniteLoader>
                )}
              </AutoSizer>
            ) : (
              <div className="flex justify-center items-center h-full">
                <CircularProgress />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex justify-end items-center gap-3 pt-4 border-t">
        <button
          type="button"
          className="btn btn-outline btn-danger"
          onClick={handleCancelSelection}
          disabled={isSubmitting}
        >
          <FormattedMessage id="COMMON.CANCEL" defaultMessage="Cancel" />
        </button>
        <button
          type="button"
          className="btn btn-success"
          onClick={handleSaveChanges}
          disabled={isSubmitting || (vehiclesToLink.length === 0 && vehiclesToUnlink.length === 0)}
        >
          {isSubmitting ? (
            <CircularProgress size={20} color="inherit" />
          ) : (
            <FormattedMessage id="COMMON.SAVE" defaultMessage="Save" />
          )}
        </button>
      </div>
    </div>
  );
};

export { VehicleLinking };
