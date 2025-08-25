import React from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { EmployeeDto } from '@/api/employees';

interface ContactBlockProps {
  employee?: EmployeeDto;
}

export const ContactBlock: React.FC<ContactBlockProps> = ({ employee }) => {
  const intl = useIntl();

  return (
    <div className="card pb-2.5">
      <div className="card-header" id="employee_contact">
        <h3 className="card-title">
          <FormattedMessage id="EMPLOYEE.ADD.CONTACT.TITLE" />
        </h3>
      </div>
      <div className="card-body grid gap-5">
        {/* Emergency Contact */}
        <div className="grid gap-2.5">
          <label className="form-label">
            <FormattedMessage id="EMPLOYEE.ADD.CONTACT.EMERGENCY_CONTACT_NAME" />
          </label>
          <input
            type="text"
            className="input"
            name="emergencyContactName"
            defaultValue={employee?.emergencyContactName || ''}
            placeholder={intl.formatMessage({
              id: 'EMPLOYEE.ADD.CONTACT.EMERGENCY_CONTACT_NAME.PLACEHOLDER'
            })}
          />
        </div>

        {/* Emergency Contact Phone */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
          <div className="grid gap-2.5">
            <label className="form-label">
              <FormattedMessage id="EMPLOYEE.ADD.CONTACT.EMERGENCY_PHONE_CODE" />
            </label>
            <input
              type="text"
              className="input"
              name="emergencyContactPhoneCode"
              defaultValue={employee?.emergencyContactPhoneCode || '+90'}
              placeholder="+90"
            />
          </div>
          <div className="grid gap-2.5 lg:col-span-3">
            <label className="form-label">
              <FormattedMessage id="EMPLOYEE.ADD.CONTACT.EMERGENCY_PHONE" />
            </label>
            <input
              type="tel"
              className="input"
              name="emergencyContactPhone"
              defaultValue={employee?.emergencyContactPhone || ''}
              placeholder={intl.formatMessage({
                id: 'EMPLOYEE.ADD.CONTACT.EMERGENCY_PHONE.PLACEHOLDER'
              })}
            />
          </div>
        </div>

        {/* Address */}
        <div className="grid gap-2.5">
          <label className="form-label">
            <FormattedMessage id="EMPLOYEE.ADD.CONTACT.ADDRESS" />
          </label>
          <textarea
            className="textarea"
            name="address"
            rows={3}
            defaultValue={employee?.address || ''}
            placeholder={intl.formatMessage({ id: 'EMPLOYEE.ADD.CONTACT.ADDRESS.PLACEHOLDER' })}
          />
        </div>

        {/* City and Country */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="grid gap-2.5">
            <label className="form-label">
              <FormattedMessage id="EMPLOYEE.ADD.CONTACT.CITY" />
            </label>
            <input
              type="text"
              className="input"
              name="city"
              defaultValue={employee?.city || ''}
              placeholder={intl.formatMessage({ id: 'EMPLOYEE.ADD.CONTACT.CITY.PLACEHOLDER' })}
            />
          </div>
          <div className="grid gap-2.5">
            <label className="form-label">
              <FormattedMessage id="EMPLOYEE.ADD.CONTACT.COUNTRY" />
            </label>
            <input
              type="text"
              className="input"
              name="country"
              defaultValue={employee?.country || ''}
              placeholder={intl.formatMessage({ id: 'EMPLOYEE.ADD.CONTACT.COUNTRY.PLACEHOLDER' })}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
