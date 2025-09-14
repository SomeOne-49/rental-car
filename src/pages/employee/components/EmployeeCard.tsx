import { EmployeeDto } from '@/api/employees';
import { KeenIcon } from '@/components';
import { Link } from 'react-router-dom';
import { useIntl } from 'react-intl';
import { useDialogs } from '@toolpad/core/useDialogs';
import { useDeleteEmployee } from '@/api/hooks';

type EmployeeCardProps = {
  employee: EmployeeDto;
  onEmployeeDeleted?: () => void;
};

export default function EmployeeCard({ employee, onEmployeeDeleted }: EmployeeCardProps) {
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
              <KeenIcon icon="user" className="text-blue-500" />
            </div>
            <div>
              <h4 className="font-semibold text-gray-900">{employee.name}</h4>
            </div>
          </div>

          {/* Actions Dropdown */}
          <div className="flex gap-2 items-center">
            <Link
              to={`/employees/edit/${employee.id}`}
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
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <KeenIcon icon="sms" className="text-gray-400" />
            <span>{employee.email}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <KeenIcon icon="phone" className="text-gray-400" />
            <span>
              {employee.phoneCode} {employee.phone}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
