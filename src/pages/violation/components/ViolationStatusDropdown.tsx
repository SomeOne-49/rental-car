import { CellContext } from '@tanstack/react-table';
import { useSettings } from '@/providers';
import { useDataGrid } from '@/components';
import { IViolationTableData, updateViolationStatus } from '@/api/violation.ts';
import { StatusDropdown } from '@/pages/dashboards/blocks/StatusDropdown.tsx';
import { useIntl } from 'react-intl';
import { useQueryClient } from '@tanstack/react-query';

export const ViolationStatusDropdown = (
  info: CellContext<IViolationTableData, unknown> & {
    refetch: () => void;
  }
) => {
  const { settings } = useSettings();
  const intl = useIntl();
  const queryClient = useQueryClient();

  return (
    <StatusDropdown
      selected={info.row.original.status.toString()}
      setSelected={async (status) => {
        await updateViolationStatus(info.row.original.id, status);
        queryClient.invalidateQueries({ queryKey: ['violations'] });
        info.refetch();
      }}
      options={{
        ongoing: {
          color: '#F1416C',
          backgroundColor: settings.themeMode == 'dark' ? '#15171c' : '#ffffff',
          name: intl.formatMessage({ id: 'VIOLATION.STATUS.ONGOING' })
        },
        finished: {
          color: '#50CD89',
          backgroundColor: settings.themeMode == 'dark' ? '#15171c' : '#ffffff',
          name: intl.formatMessage({ id: 'VIOLATION.STATUS.FINISHED' })
        }
      }}
    />
  );
};
