import { useState } from 'react';
import { KeenIcon } from '@/components';
import { Download, Filter, Loader2 } from 'lucide-react';
import clsx from 'clsx';
import { FormattedMessage, useIntl } from 'react-intl';
import DebouncedSearchInput from '@/components/DebouncedInputField';
import ReservationsCardsView from '@/components/blocks/reservation-view/ReservationsCardsView';
import { useExportLoading } from '@/pages/reports/context/ExportLoadingHooks';
import { downloadFile } from '@/utils';
import { enqueueSnackbar } from 'notistack';
import { exportReservationReport } from '@/api/reservations';
import ReservationsGridView from '@/components/blocks/reservation-view/ReservationsGridView';
import { useReservationFilters } from '@/hooks/useReservationFilters';
import ReservationFilterModal from '@/pages/dashboards/blocks/ReservationFiltersModal';

type ViewMode = 'grid' | 'card';

type ReservationListProps = {
  fetchReservationStats: () => void;
};

function ReservationList({ fetchReservationStats }: ReservationListProps) {
  const intl = useIntl();
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterModalOpen, setFilterModalOpen] = useState(false);
  const { isExporting, startExporting, stopExporting } = useExportLoading();

  const { filters, updateFilters, resetFilters, getDataGridFilters, getActiveFiltersCount } =
    useReservationFilters();

  const activeFiltersCount = getActiveFiltersCount();

  const handleExport = async () => {
    try {
      startExporting('ReservationList');
      const response = await exportReservationReport({
        pageIndex: 0,
        pageSize: 100
      });
      downloadFile(response);

      enqueueSnackbar(
        intl.formatMessage(
          { id: 'COMMON.EXPORT_SUCCESS' },
          { defaultMessage: 'Export successful' }
        ),
        {
          variant: 'success'
        }
      );
    } catch (error) {
      console.error('Export error:', error);
      enqueueSnackbar(
        intl.formatMessage(
          { id: 'COMMON.EXPORT_ERROR' },
          { defaultMessage: 'Failed to export devices' }
        ),
        {
          variant: 'error'
        }
      );
    } finally {
      stopExporting();
    }
  };

  return (
    <div className="min-h-0 card">
      <div className="px-4 sm:px-7 pt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="card-title">
          <h3>
            <FormattedMessage id="RESERVATION.LIST.RESERVATION" />
          </h3>
          <h4 className="text-sm font-thin text-[#B5B5C3]">
            <FormattedMessage id="RESERVATION.LIST.COUNT" values={{ count: 0 }} />
          </h4>
        </div>

        <div className="flex items-center justify-end gap-3">
          {/* View Mode Buttons */}
          <button
            className={clsx(
              'p-3 transition-colors border rounded-lg flex items-center justify-center',
              viewMode === 'card' ? 'text-info border-info' : 'hover:bg-gray-50'
            )}
            onClick={() => setViewMode('card')}
          >
            <KeenIcon
              style="duotone"
              icon="category"
              className={clsx(viewMode === 'card' ? 'text-info' : 'text-gray-400')}
            />
          </button>
          <button
            className={clsx(
              'p-3 transition-colors border rounded-lg flex items-center justify-center',
              viewMode === 'grid' ? 'text-info border-info' : 'hover:bg-gray-50'
            )}
            onClick={() => setViewMode('grid')}
          >
            <KeenIcon
              style="duotone"
              icon="row-horizontal"
              className={clsx(viewMode === 'grid' ? 'text-info' : 'text-gray-400')}
            />
          </button>

          {/* Filter Button */}
          <button
            className="flex items-center gap-2 px-3 py-2 text-gray-600 rounded-lg border hover:bg-gray-50"
            onClick={() => setFilterModalOpen(true)}
            type="button"
          >
            <Filter size={16} />
            <span>
              <FormattedMessage id="RESERVATION.ACTIONS.FILTERS" />
            </span>
            {activeFiltersCount > 0 && (
              <span className="flex items-center justify-center w-5 h-5 text-xs bg-gray-100 rounded-full">
                {activeFiltersCount}
              </span>
            )}
          </button>

          {/* Export Button */}
          <button
            className={clsx(
              'flex items-center gap-2 px-3 py-2 text-gray-600 rounded-lg border font-medium',
              isExporting ? 'opacity-60 cursor-not-allowed bg-gray-100' : 'hover:bg-gray-50'
            )}
            onClick={handleExport}
            type="button"
            disabled={isExporting}
          >
            {isExporting ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
            <span>
              <FormattedMessage id="COMMON.EXPORT" />
            </span>
          </button>

          {/* Search Input */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <KeenIcon style="duotone" icon="magnifier" />
            </div>
            <DebouncedSearchInput
              type="search"
              className="w-64 pl-10 pr-4 py-2 text-sm border rounded-lg focus:outline-none focus:ring-1 focus:ring-info focus:border-info input"
              placeholder={intl.formatMessage({ id: 'RESERVATION.ACTIONS.SEARCH.PLACEHOLDER' })}
              onDebounce={setSearchQuery}
            />
          </div>
        </div>
      </div>

      <div className="gap-cols responsive-card">
        <div className="card-body pt-2 px-2 sm:px-6 pb-7">
          {viewMode === 'grid' ? (
            <ReservationsGridView searchQuery={searchQuery} filters={getDataGridFilters()} />
          ) : (
            <ReservationsCardsView
              columnCount={2}
              searchQuery={searchQuery}
              filters={filters}
              refetchStats={fetchReservationStats}
            />
          )}
        </div>
      </div>

      {/* Filter Modal */}
      <ReservationFilterModal
        open={filterModalOpen}
        onClose={() => setFilterModalOpen(false)}
        filters={filters}
        onApplyFilters={updateFilters}
        onResetFilters={resetFilters}
      />
    </div>
  );
}

export { ReservationList };
