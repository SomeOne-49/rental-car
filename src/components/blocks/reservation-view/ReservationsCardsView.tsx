import { getReservations, ReservationDetails } from '@/api/reservations';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AutoSizer, Grid, InfiniteLoader } from 'react-virtualized';
import { Paginated } from '@/api/common.ts';
import ReservationCard from './ReservationCard';
import { ReservationFilters } from '@/hooks/useReservationFilters';

const COLUMN_COUNT = 3;
const SCROLLBAR_WIDTH = 20;
const PAGE_SIZE = 10;

type ReservationsCardsViewProps = {
  searchQuery: string;
  refetchStats?: () => void;
  columnCount?: number;
  filters?: ReservationFilters;
};

export default function ReservationsCardsView({
  searchQuery,
  refetchStats,
  columnCount = COLUMN_COUNT,
  filters = {}
}: ReservationsCardsViewProps) {
  const [reservations, setReservations] = useState<Paginated<ReservationDetails>>();

  const [maxLoadedIndex, setMaxLoadedIndex] = useState(0);
  const [allLoaded, setAllLoaded] = useState(false);

  const getApiFilters = useCallback(() => {
    const apiFilters: { id: string; value: unknown }[] = [];

    if (searchQuery) {
      apiFilters.push({ id: '__any', value: searchQuery });
    }

    // Add reservation-specific filters
    Object.entries(filters).forEach(([key, value]) => {
      if (value) {
        apiFilters.push({ id: key, value });
      }
    });

    return apiFilters;
  }, [searchQuery, filters]);

  useEffect(() => {
    setReservations(undefined);
    setMaxLoadedIndex(0);
    setAllLoaded(false);
  }, [searchQuery, filters]);

  const viewRowCount = useMemo(() => {
    return allLoaded
      ? Math.ceil((reservations?.totalCount ?? 0) / columnCount)
      : Math.ceil(maxLoadedIndex / columnCount) + PAGE_SIZE;
  }, [allLoaded, columnCount, reservations?.totalCount, maxLoadedIndex]);

  const isRowLoaded = ({ index: rowIndex }: { index: number }) => {
    if (!reservations?.data) return false;
    const baseIndex = rowIndex * columnCount;
    for (let i = 0; i < columnCount; i++) {
      if (!reservations.data[baseIndex + i]) {
        return false;
      }
    }
    return true;
  };

  const loadMoreRows = async ({
    startIndex,
    stopIndex
  }: {
    startIndex: number;
    stopIndex: number;
  }) => {
    if (allLoaded) return;

    const itemStart = startIndex * columnCount;
    const itemStop = stopIndex * columnCount + (columnCount - 1);

    const fetched = await getReservations({
      pageIndex: Math.floor(itemStart / PAGE_SIZE),
      pageSize: PAGE_SIZE,
      filters: getApiFilters()
    });

    if (itemStop >= fetched.totalCount) {
      setAllLoaded(true);
    }

    setReservations((prev) => {
      const oldData = prev?.data ?? [];
      const newData = [...oldData];

      fetched.data.forEach((item, index) => {
        newData[itemStart + index] = item;
      });

      return {
        ...fetched,
        data: newData
      };
    });

    setMaxLoadedIndex(Math.max(maxLoadedIndex, itemStop));
  };

  async function refetchAllLoadedRows() {
    if (maxLoadedIndex < 0) return;
    const fetched = await getReservations({
      start: 0,
      end: maxLoadedIndex,
      search: searchQuery
    });
    setReservations(fetched);
  }

  useEffect(() => {
    (async () => {
      const fetched = await getReservations({
        start: 0,
        end: 9,
        search: searchQuery
      });
      setReservations(fetched);
      setMaxLoadedIndex(9);
    })();
  }, [searchQuery]);

  return (
    <InfiniteLoader isRowLoaded={isRowLoaded} loadMoreRows={loadMoreRows} rowCount={viewRowCount}>
      {({ onRowsRendered, registerChild }) => (
        <div style={{ width: '100%', height: '600px' }}>
          <AutoSizer>
            {({ width, height }) => {
              const widthWithoutScrollBar = width - SCROLLBAR_WIDTH;

              return (
                <Grid
                  ref={registerChild}
                  width={width}
                  height={height}
                  columnCount={columnCount}
                  columnWidth={widthWithoutScrollBar / columnCount}
                  rowCount={viewRowCount}
                  rowHeight={300}
                  overscanRowCount={2}
                  onSectionRendered={({ rowOverscanStartIndex, rowOverscanStopIndex }) =>
                    onRowsRendered({
                      startIndex: rowOverscanStartIndex,
                      stopIndex: rowOverscanStopIndex
                    })
                  }
                  cellRenderer={({ key, rowIndex, columnIndex, style }) => {
                    const itemIndex = rowIndex * columnCount + columnIndex;
                    const reservation = reservations?.data[itemIndex];

                    if (itemIndex >= (reservations?.totalCount ?? 0)) {
                      return null;
                    }

                    return (
                      <div key={key} style={style} className="p-2">
                        <ReservationCard
                          reservation={reservation}
                          refetchReservations={refetchAllLoadedRows}
                          refetchStats={refetchStats}
                        />
                      </div>
                    );
                  }}
                />
              );
            }}
          </AutoSizer>
        </div>
      )}
    </InfiniteLoader>
  );
}
