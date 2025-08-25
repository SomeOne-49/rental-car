import { EmployeeDto } from '@/api/employees';
import { KeenIcon } from '@/components';
import { Menu, MenuItem, MenuLink, MenuSub, MenuTitle, MenuToggle, MenuIcon } from '@/components/menu';
import { Link } from 'react-router-dom';
import { FormattedMessage, useIntl } from 'react-intl';
import { useSnackbar } from 'notistack';
import { useDialogs } from '@toolpad/core/useDialogs';
import { useDeleteEmployee } from '@/api/hooks';

type EmployeeCardProps = {
  employee: EmployeeDto;
  onEmployeeDeleted?: () => void;
};

export default function EmployeeCard({ employee, onEmployeeDeleted }: EmployeeCardProps) {
  const intl = useIntl();
  const { enqueueSnackbar } = useSnackbar();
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
        await deleteEmployeeMutation.mutateAsync(employee.id!);
        onEmployeeDeleted?.();
      } catch (error) {
        // Error is already handled in the mutation
      }
    }
  };

  return (
    <div className="card">
      <div className="card-body">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
              <KeenIcon icon="user" className="text-blue-600" />
            </div>
            <div>
              <h4 className="font-semibold text-gray-900">{employee.fullName}</h4>
              <p className="text-sm text-gray-500">{employee.position || '-'}</p>
            </div>
          </div>
          
          {/* Actions Dropdown */}
          <Menu>
            <MenuItem>
              <MenuToggle className="btn btn-sm btn-icon btn-light btn-clear">
                <MenuIcon>
                  <KeenIcon icon="dots-vertical" />
                </MenuIcon>
              </MenuToggle>
              <MenuSub className="menu-default">
                <MenuItem>
                  <MenuLink path={`/employees/edit/${employee.id}`}>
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
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <KeenIcon icon="sms" className="text-gray-400" />
            <span>{employee.email}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <KeenIcon icon="phone" className="text-gray-400" />
            <span>{employee.phoneCode} {employee.phone}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <KeenIcon icon="office-bag" className="text-gray-400" />
            <span>{employee.department || '-'}</span>
          </div>
          {employee.hireDate && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <KeenIcon icon="calendar" className="text-gray-400" />
              <span>{employee.hireDate}</span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between mt-4 pt-4 border-t">
          <span className={`px-2 py-1 text-xs rounded-full ${
            employee.status 
              ? 'bg-green-100 text-green-800' 
              : 'bg-red-100 text-red-800'
          }`}>
            {employee.status 
              ? intl.formatMessage({ id: 'COMMON.STATUS.ACTIVE' })
              : intl.formatMessage({ id: 'COMMON.STATUS.INACTIVE' })
            }
          </span>
          
          <Link 
            to={`/employees/edit/${employee.id}`}
            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
          >
            <FormattedMessage id="COMMON.VIEW_DETAILS" />
          </Link>
        </div>
      </div>
    </div>
  );
}