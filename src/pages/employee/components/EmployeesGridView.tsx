import { DataGrid, KeenIcon, TDataGridRequestParams, useDataGrid } from '@/components';
import {
  Menu,
  MenuIcon,
  MenuItem,
  MenuLink,
  MenuSub,
  MenuTitle,
  MenuToggle
} from '@/components/menu';
import { ColumnDef } from '@tanstack/react-table';
import { useCallback, useMemo } from 'react';
import {
  getEmployees,
  EmployeeDto
} from '@/api/employees';
import { Link } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import { FormattedMessage, useIntl } from 'react-intl';
import { useDialogs } from '@toolpad/core/useDialogs';
import { useDeleteEmployee } from '@/api/hooks';

type EmployeesGridViewProps = {
  searchQuery: string;
  refetchStats: () => void;
  onEmployeeDeleted?: () => void;
};

export default function EmployeesGridView({ searchQuery, refetchStats, onEmployeeDeleted }: EmployeesGridViewProps) {
  const intl = useIntl();

  const handleGetEmployees = useCallback(async (params: TDataGridRequestParams) => {
    return await getEmployees(params);
  }, []);

  const columns = useMemo<ColumnDef<EmployeeDto>[]>(
    () => [
      {
        accessorKey: 'fullName',
        header: intl.formatMessage({ id: 'EMPLOYEE.GRID.HEADER.NAME' }),
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <div className="font-bold text-[#3F4254]">{row.original.fullName}</div>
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
        cell: ({ row }) => <span>{row.original.phoneCode} {row.original.phone}</span>
      },
      {
        accessorKey: 'position',
        header: intl.formatMessage({ id: 'EMPLOYEE.GRID.HEADER.POSITION' }),
        enableSorting: true,
        cell: ({ row }) => <span>{row.original.position || '-'}</span>
      },
      {
        accessorKey: 'department',
        header: intl.formatMessage({ id: 'EMPLOYEE.GRID.HEADER.DEPARTMENT' }),
        enableSorting: true,
        cell: ({ row }) => <span>{row.original.department || '-'}</span>
      },
      {
        accessorKey: 'hireDate',
        header: intl.formatMessage({ id: 'EMPLOYEE.GRID.HEADER.HIRE_DATE' }),
        enableSorting: true,
        cell: ({ row }) => <span>{row.original.hireDate || '-'}</span>
      },
      {
        accessorKey: 'status',
        header: intl.formatMessage({ id: 'EMPLOYEE.GRID.HEADER.STATUS' }),
        enableSorting: true,
        cell: ({ row }) => (
          <span className={`px-2 py-1 text-xs rounded-full ${
            row.original.status 
              ? 'bg-green-100 text-green-800' 
              : 'bg-red-100 text-red-800'
          }`}>
            {row.original.status 
              ? intl.formatMessage({ id: 'COMMON.STATUS.ACTIVE' })
              : intl.formatMessage({ id: 'COMMON.STATUS.INACTIVE' })
            }
          </span>
        )
      },
      {
        id: 'actions',
        header: intl.formatMessage({ id: 'EMPLOYEE.GRID.HEADER.ACTIONS' }),
        cell: ({ row }) => <ActionsDropdown employeeId={row.original.id || ''} onEmployeeDeleted={onEmployeeDeleted} />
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
    () => (searchQuery ? [{ id: 'search', value: searchQuery }] : []),
    [searchQuery]
  );

  return (
    <DataGrid 
      columns={columns} 
      serverSide 
      onFetchData={onFetchData} 
      filters={filters}
    />
  );
}

type ActionsDropdownProps = {
  employeeId: string;
  onEmployeeDeleted?: () => void;
};

function ActionsDropdown({ employeeId, onEmployeeDeleted }: ActionsDropdownProps) {
  const { enqueueSnackbar } = useSnackbar();
  const intl = useIntl();
  const dialogs = useDialogs();
  const deleteEmployeeMutation = useDeleteEmployee();

  const handleDeleteEmployee = async () => {
    const confirmed = await dialogs.confirm(
      intl.formatMessage({ id: 'EMPLOYEE.DELETE.MESSAGE' }),
      {
        title: intl.formatMessage({ id: 'EMPLOYEE.DELETE.TITLE' }),
        okText: intl.formatMessage({ id: 'EMPLOYEE.ACTIONS.DELETE' }),
        cancelText: intl.formatMessage({ id: 'COMMON.CANCEL' })
      }
    );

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
    <Menu>
      <MenuItem>
        <MenuToggle className="btn btn-sm btn-icon btn-light btn-clear">
          <MenuIcon>
            <KeenIcon icon="dots-vertical" />
          </MenuIcon>
        </MenuToggle>
        <MenuSub className="menu-default">
          <MenuItem>
            <MenuLink path={`/employees/edit/${employeeId}`}>
              <MenuIcon>
                <KeenIcon icon="notepad-edit" />
              </MenuIcon>
              <MenuTitle>
                <FormattedMessage id="EMPLOYEE.ACTIONS.EDIT" />
              </MenuTitle>
            </MenuLink>
          </MenuItem>
          <MenuItem onClick={handleDeleteEmployee}>
            <MenuLink>
              <MenuIcon>
                <KeenIcon icon="trash" />
              </MenuIcon>
              <MenuTitle>
                <FormattedMessage id="EMPLOYEE.ACTIONS.DELETE" />
              </MenuTitle>
            </MenuLink>
          </MenuItem>
        </MenuSub>
      </MenuItem>
    </Menu>
  );
}