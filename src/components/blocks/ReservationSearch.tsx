import { getCustomerDetails } from '@/api/customers';
import { getReservations, ReservationDetails } from '@/api/reservations';
import { KeenIcon } from '@/components';
import { Skeleton } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useCallback, useEffect, useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { AutoSizer, InfiniteLoader, List } from 'react-virtualized';

interface ReservationSearchProps {
  initialSearch?: {
    id: string;
    customerId: string;
    customerName?: string;
    vehiclePlate: string;
  };
  required?: boolean;
  place?: 'top' | 'bottom';
  onSelect: (reservation: {
    customerId: string;
    customerName: string;
    vehiclePlate: string;
    vehicleId: string;
  }) => void;
  onEmpty: () => void;
}

export const ReservationSearch = ({
  initialSearch,
  required = false,
  place = 'bottom',
  onSelect,
  onEmpty
}: ReservationSearchProps) => {
  const { formatMessage } = useIntl();
  const [privateSearch, setPrivateSearch] = useState('');
  const [selectedReservation, setSelectedReservation] = useState<
    | {
        id: string;
        customerId: string;
        customerName: string;
        vehiclePlate: string;
      }
    | undefined
  >(undefined);

  const [allReservations, setAllReservations] = useState<ReservationDetails[]>([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [hasNextPage, setHasNextPage] = useState(true);
  const [focused, setFocused] = useState(false);
  const [hovered, setHovered] = useState(false);

  const PAGE_SIZE = 50;

  // Query reservations with pagination
  const {
    data: reservationsData,
    isLoading,
    isFetching
  } = useQuery({
    queryKey: ['reservations-search', privateSearch, currentPage],
    queryFn: () =>
      getReservations({
        pageIndex: currentPage,
        pageSize: PAGE_SIZE,
        filters: privateSearch ? [{ id: '__any', value: privateSearch }] : [],
        sorting: [{ id: 'createdAt', desc: true }]
      }),
    enabled: true
  });

  // Update reservations when new data arrives
  useEffect(() => {
    if (reservationsData) {
      if (currentPage === 0) {
        // First page or search reset
        setAllReservations(reservationsData.data);
      } else {
        // Append new page data
        setAllReservations((prev) => [...prev, ...reservationsData.data]);
      }

      // Check if there are more pages
      const totalLoaded = (currentPage + 1) * PAGE_SIZE;
      setHasNextPage(totalLoaded < reservationsData.totalCount);
    }
  }, [reservationsData, currentPage]);

  // Reset pagination when search changes
  useEffect(() => {
    if (privateSearch) {
      setCurrentPage(0);
      setAllReservations([]);
      setHasNextPage(true);
    }
  }, [privateSearch]);

  // Load more data for infinite scrolling
  const loadMoreRows = useCallback(
    ({ startIndex, stopIndex }: { startIndex: number; stopIndex: number }) => {
      if (!hasNextPage || isFetching) return Promise.resolve();

      const nextPage = Math.ceil(stopIndex / PAGE_SIZE);
      if (nextPage > currentPage) {
        setCurrentPage(nextPage);
      }
      return Promise.resolve();
    },
    [hasNextPage, isFetching, currentPage, PAGE_SIZE]
  );

  // Check if row is loaded
  const isRowLoaded = useCallback(
    ({ index }: { index: number }) => {
      return !!allReservations[index];
    },
    [allReservations]
  );

  // Update search display when reservation is selected
  useEffect(() => {
    if (selectedReservation) {
      const displayText = [selectedReservation?.customerName, selectedReservation.vehiclePlate]
        .filter((item) => Boolean(item))
        .join(' | ');
      setPrivateSearch(displayText);
    }
  }, [selectedReservation]);

  // Set initial values from props in edit mode
  useEffect(() => {
    if (initialSearch) {
      const displayText = `${initialSearch.customerName} - ${initialSearch.vehiclePlate}`;
      setPrivateSearch(displayText);
      setSelectedReservation({
        id: initialSearch.id,
        customerId: initialSearch.customerId || '',
        customerName: initialSearch.customerName || '',
        vehiclePlate: initialSearch.vehiclePlate
      });
    }
  }, [initialSearch]);

  // Calculate total row count for infinite loader
  const rowCount = hasNextPage ? allReservations.length + 1 : allReservations.length;

  return (
    <>
      <div className="grid gap-2.5">
        <label className="form-label">
          <FormattedMessage
            id="MAINTENANCE.FORM.RESERVATION"
            defaultMessage="Related Reservation"
          />
        </label>
        <div className="input shrink-0 relative">
          <input
            type="text"
            placeholder={formatMessage({
              id: 'RESERVATION.SEARCH.PLACEHOLDER',
              defaultMessage: 'Search by customer name, vehicle plate, or reservation ID...'
            })}
            value={privateSearch}
            onChange={(e) => setPrivateSearch(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            required={required}
          />
          <button
            className="btn btn-icon"
            type="button"
            onClick={() => {
              setPrivateSearch('');
              setSelectedReservation(undefined);
              onEmpty();
            }}
          >
            <KeenIcon icon="cross" />
          </button>
          {(focused || hovered) && (
            <div
              className={`absolute ${place === 'top' ? 'bottom' : 'top'}-[calc(100%+4px)] px-2 left-0 w-full max-h-96 card dark:border-gray-200 mt-1 z-50`}
              onMouseEnter={() => setHovered(true)}
              onMouseLeave={() => setHovered(false)}
            >
              {isLoading && currentPage === 0 ? (
                <div className="p-2">
                  <FormattedMessage id="COMMON.LOADING" />
                </div>
              ) : allReservations.length > 0 ? (
                <AutoSizer disableHeight>
                  {({ width }) => (
                    <InfiniteLoader
                      isRowLoaded={isRowLoaded}
                      loadMoreRows={loadMoreRows}
                      rowCount={rowCount}
                    >
                      {({ onRowsRendered, registerChild }) => (
                        <List
                          ref={registerChild}
                          className="scrollable-y !overflow-x-hidden"
                          height={384}
                          width={width}
                          rowCount={rowCount}
                          rowHeight={60}
                          onRowsRendered={onRowsRendered}
                          rowRenderer={({ key, index, style }) => {
                            const reservation = allReservations[index];

                            if (!reservation) {
                              return (
                                <div key={key} style={style}>
                                  <Skeleton height={60} />
                                </div>
                              );
                            }

                            const formatStatus = (status: string) => {
                              return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
                            };

                            const getStatusColor = (status: string) => {
                              switch (status.toUpperCase()) {
                                case 'COMPLETED':
                                  return 'text-green-600';
                                case 'CONFIRMED':
                                  return 'text-blue-600';
                                case 'INPROGRESS':
                                  return 'text-yellow-600';
                                case 'CANCELED':
                                  return 'text-red-600';
                                default:
                                  return 'text-gray-600';
                              }
                            };

                            return (
                              <div key={key} style={style}>
                                <div
                                  className="p-3 hover:bg-gray-50 flex flex-col gap-1 cursor-pointer border-b border-gray-100 last:border-b-0 transition-colors"
                                  onClick={() => {
                                    const reservationData = {
                                      id: reservation.id,
                                      customerId: reservation.customerId,
                                      customerName: reservation.customerFullName || '',
                                      vehiclePlate: reservation.vehiclePlate || 'No Plate'
                                    };
                                    setSelectedReservation(reservationData);
                                    setHovered(false);
                                    onSelect({
                                      customerId: reservation.customerId,
                                      customerName: reservation.customerFullName || '',
                                      vehiclePlate: reservation.vehiclePlate || 'No Plate',
                                      vehicleId: reservation.vehicleId
                                    });
                                  }}
                                >
                                  <div className="flex justify-between items-center">
                                    <span className="font-semibold text-sm text-gray-800">
                                      {reservation.customerFullName}
                                    </span>
                                    <span
                                      className={`text-xs font-medium ${getStatusColor(reservation.status)}`}
                                    >
                                      {formatStatus(reservation.status)}
                                    </span>
                                  </div>
                                  <div className="flex justify-between items-center text-xs text-gray-600">
                                    <span className="font-mono">
                                      {[
                                        reservation.vehiclePlate,
                                        reservation.vehicleBrand,
                                        reservation.vehicleModel
                                      ]
                                        .filter((item) => Boolean(item))
                                        .join(' | ')}
                                    </span>
                                    <span>
                                      {reservation.pickUpDate} → {reservation.dropOffDate}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            );
                          }}
                        />
                      )}
                    </InfiniteLoader>
                  )}
                </AutoSizer>
              ) : privateSearch ? (
                <div className="p-3 text-gray-500 text-sm text-center">
                  <FormattedMessage
                    id="RESERVATION.SEARCH.NO_RESULTS"
                    defaultMessage="No reservations found matching your search"
                  />
                </div>
              ) : (
                <div className="p-3 text-gray-500 text-sm text-center">
                  <FormattedMessage
                    id="RESERVATION.SEARCH.TYPE_TO_SEARCH"
                    defaultMessage="Type to search reservations..."
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Hidden inputs for form submission */}
      <input type="hidden" name="reservationId" value={selectedReservation?.id || ''} />
    </>
  );
};
