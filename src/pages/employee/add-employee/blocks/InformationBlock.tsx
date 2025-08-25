import React, { useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { EmployeeDto } from '@/api/employees';
import { UserHierarchyPicker } from '@/components/UserHierarchyPicker';

interface InformationBlockProps {
  employee?: EmployeeDto;
}

export const InformationBlock: React.FC<InformationBlockProps> = ({ employee }) => {
  const intl = useIntl();
  const [selectedUserId, setSelectedUserId] = useState(employee?.userId || '');
  const [selectedUserName, setSelectedUserName] = useState('');

  const handleUserSelect = (userId: string, userName: string) => {
    setSelectedUserId(userId);
    setSelectedUserName(userName);
  };

  return (
    <div className="card pb-2.5">
      <div className="card-header" id="employee_information">
        <h3 className="card-title">
          <FormattedMessage id="EMPLOYEE.ADD.INFORMATION.TITLE" />
        </h3>
      </div>
      <div className="card-body grid gap-5">
        {/* User Selection */}
        <div className="grid gap-2.5">
          <label className="form-label">
            <FormattedMessage id="EMPLOYEE.ADD.INFORMATION.USER" />
          </label>
          <div className="text-sm text-gray-600 mb-2">
            <FormattedMessage id="EMPLOYEE.ADD.INFORMATION.USER.DESCRIPTION" />
          </div>
          <UserHierarchyPicker
            selectedUserId={selectedUserId}
            onUserSelect={handleUserSelect}
            fieldName="userId"
          />
          {selectedUserName && (
            <div className="text-sm text-green-600 mt-1">
              <FormattedMessage
                id="EMPLOYEE.ADD.INFORMATION.USER.SELECTED"
                values={{ name: selectedUserName }}
              />
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          {/* Full Name */}
          <div className="grid gap-2.5">
            <label className="form-label">
              <FormattedMessage id="EMPLOYEE.ADD.INFORMATION.FULL_NAME" />
            </label>
            <input
              type="text"
              className="input"
              name="name"
              defaultValue={employee?.fullName || ''}
              placeholder={intl.formatMessage({
                id: 'EMPLOYEE.ADD.INFORMATION.FULL_NAME.PLACEHOLDER'
              })}
              required
            />
          </div>

          {/* Email */}
          <div className="grid gap-2.5">
            <label className="form-label">
              <FormattedMessage id="EMPLOYEE.ADD.INFORMATION.EMAIL" />
            </label>
            <input
              type="email"
              className="input"
              name="email"
              defaultValue={employee?.email || ''}
              placeholder={intl.formatMessage({ id: 'EMPLOYEE.ADD.INFORMATION.EMAIL.PLACEHOLDER' })}
              required
            />
          </div>
        </div>
        {/* Phone */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
          <div className="grid gap-2.5">
            <label className="form-label">
              <FormattedMessage id="EMPLOYEE.ADD.CONTACT.PHONE_CODE" />
            </label>
            <input
              type="text"
              className="input"
              name="phoneCode"
              defaultValue={employee?.phoneCode || '+90'}
              placeholder="+90"
              required
            />
          </div>
          <div className="grid gap-2.5 lg:col-span-3">
            <label className="form-label">
              <FormattedMessage id="EMPLOYEE.ADD.CONTACT.PHONE" />
            </label>
            <input
              type="tel"
              className="input"
              name="phone"
              defaultValue={employee?.phone || ''}
              placeholder={intl.formatMessage({ id: 'EMPLOYEE.ADD.CONTACT.PHONE.PLACEHOLDER' })}
              required
            />
          </div>
        </div>
      </div>
    </div>
  );
};
