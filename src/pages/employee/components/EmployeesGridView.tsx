import { DataGrid, KeenIcon, TDataGridRequestParams } from '@/components';
import { ColumnDef } from '@tanstack/react-table';
import { useCallback, useMemo } from 'react';
import { EmployeeDto, getEmployeesByUserId } from '@/api/employees';
import { useIntl } from 'react-intl';
import { useDialogs } from '@toolpad/core/useDialogs';
import { useDeleteEmployee } from '@/api/hooks';
import { useAuthContext } from '@/auth';
import { Link } from 'react-router';

type EmployeesGridViewProps = {
  searchQuery: string;
  refetchStats: () => void;
  onEmployeeDeleted?: () => void;
};

export default function EmployeesGridView({
  searchQuery,
  refetchStats,
  onEmployeeDeleted
}: EmployeesGridViewProps) {
  const intl = useIntl();

  const { currentUser } = useAuthContext();
  const userId = currentUser?.id;

  const handleGetEmployees = useCallback(
    async (params: TDataGridRequestParams) => {
      const employees = await getEmployeesByUserId(userId || '');

      let filteredEmployees = employees || [];

      // Apply search filter
      const searchFilter = params.filters?.find((filter) => filter.id === '__any');
      if (searchFilter && searchFilter.value) {
        const searchTerm = String(searchFilter.value).toLowerCase();
        filteredEmployees = employees.filter(
          (employee) =>
            employee.name?.toLowerCase().includes(searchTerm) ||
            employee.email?.toLowerCase().includes(searchTerm) ||
            employee.phone?.includes(searchTerm)
        );
      }

      return {
        data: filteredEmployees,
        totalCount: filteredEmployees.length
      };
    },
    [userId]
  );

  const columns = useMemo<ColumnDef<EmployeeDto>[]>(
    () => [
      {
        accessorKey: 'name',
        header: intl.formatMessage({ id: 'EMPLOYEE.GRID.HEADER.NAME' }),
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <div className="font-bold text-[#3F4254]">{row.original.name}</div>
          </div>
        )
      },
      {
        accessorKey: 'email',
        header: intl.formatMessage({ id: 'EMPLOYEE.GRID.HEADER.EMAIL' }),
        enableSorting: true,
        cell: ({ row }) => <span>{row.original.email}</span>
      },
      {
        accessorKey: 'phone',
        header: intl.formatMessage({ id: 'EMPLOYEE.GRID.HEADER.PHONE' }),
        enableSorting: true,
        cell: ({ row }) => (
          <span>
            {row.original.phoneCode} {row.original.phone}
          </span>
        )
      },
      {
        id: 'actions',
        header: intl.formatMessage({ id: 'EMPLOYEE.GRID.HEADER.ACTIONS' }),
        cell: ({ row }) => (
          <ActionsDropdown
            employeeId={row.original.id || ''}
            onEmployeeDeleted={onEmployeeDeleted}
          />
        )
      }
    ],
    [intl, onEmployeeDeleted]
  );

  const onFetchData = useCallback(
    async (params: TDataGridRequestParams) => {
      const result = await handleGetEmployees(params);
      return result;
    },
    [handleGetEmployees]
  );

  const filters = useMemo(
    () => (searchQuery.trim().length >= 1 ? [{ id: '__any', value: searchQuery.trim() }] : []),
    [searchQuery]
  );

  return <DataGrid columns={columns} serverSide onFetchData={onFetchData} filters={filters} />;
}

type ActionsDropdownProps = {
  employeeId: string;
  onEmployeeDeleted?: () => void;
};

function ActionsDropdown({ employeeId, onEmployeeDeleted }: ActionsDropdownProps) {
  const intl = useIntl();
  const dialogs = useDialogs();
  const deleteEmployeeMutation = useDeleteEmployee();

  const handleDeleteEmployee = async () => {
    const confirmed = await dialogs.confirm(intl.formatMessage({ id: 'EMPLOYEE.DELETE.MESSAGE' }), {
      title: intl.formatMessage({ id: 'EMPLOYEE.DELETE.TITLE' }),
      okText: intl.formatMessage({ id: 'EMPLOYEE.ACTIONS.DELETE' }),
      cancelText: intl.formatMessage({ id: 'COMMON.CANCEL' })
    });

    if (confirmed) {
      try {
        await deleteEmployeeMutation.mutateAsync(employeeId);
        onEmployeeDeleted?.();
      } catch (error) {
        // Error is already handled in the mutation
      }
    }
  };

  return (
    <>
      <div className="flex gap-2 items-center">
        <Link
          to={`/employees/edit/${employeeId}`}
          className="p-2 w-8 h-8 flex items-center justify-center rounded-full bg-[#50CD89]/10 text-green-500"
          title={intl.formatMessage({ id: 'VEHICLE.GRID.ACTION.EDIT' })}
        >
          <KeenIcon icon="notepad-edit" />
        </Link>
        <button
          onClick={handleDeleteEmployee}
          className="p-2 w-8 h-8 flex items-center justify-center rounded-full bg-red-100 text-red-600"
        >
          <KeenIcon icon="trash" />
        </button>
      </div>
    </>
  );
}
