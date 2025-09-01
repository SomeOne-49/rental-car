import React from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { EmployeeDto } from '@/api/employees';

interface EmploymentBlockProps {
  employee?: EmployeeDto;
}

export const EmploymentBlock: React.FC<EmploymentBlockProps> = ({ employee }) => {
  const intl = useIntl();

  return (
    <div className="card pb-2.5">
      <div className="card-header" id="employee_employment">
        <h3 className="card-title">
          <FormattedMessage id="EMPLOYEE.ADD.EMPLOYMENT.TITLE" />
        </h3>
      </div>
      <div className="card-body grid gap-5">
        {/* Position */}
        <div className="grid gap-2.5">
          <label className="form-label">
            <FormattedMessage id="EMPLOYEE.ADD.EMPLOYMENT.POSITION" />
          </label>
          <input
            type="text"
            className="input"
            name="position"
            defaultValue={employee?.position || ''}
            placeholder={intl.formatMessage({ id: 'EMPLOYEE.ADD.EMPLOYMENT.POSITION.PLACEHOLDER' })}
          />
        </div>

        {/* Department */}
        <div className="grid gap-2.5">
          <label className="form-label">
            <FormattedMessage id="EMPLOYEE.ADD.EMPLOYMENT.DEPARTMENT" />
          </label>
          <input
            type="text"
            className="input"
            name="department"
            defaultValue={employee?.department || ''}
            placeholder={intl.formatMessage({ id: 'EMPLOYEE.ADD.EMPLOYMENT.DEPARTMENT.PLACEHOLDER' })}
          />
        </div>

        {/* Hire Date */}
        <div className="grid gap-2.5">
          <label className="form-label">
            <FormattedMessage id="EMPLOYEE.ADD.EMPLOYMENT.HIRE_DATE" />
          </label>
          <input
            type="date"
            className="input"
            name="hireDate"
            defaultValue={employee?.hireDate || ''}
          />
        </div>

        {/* Salary */}
        <div className="grid gap-2.5">
          <label className="form-label">
            <FormattedMessage id="EMPLOYEE.ADD.EMPLOYMENT.SALARY" />
          </label>
          <input
            type="number"
            className="input"
            name="salary"
            step="0.01"
            min="0"
            defaultValue={employee?.salary || ''}
            placeholder={intl.formatMessage({ id: 'EMPLOYEE.ADD.EMPLOYMENT.SALARY.PLACEHOLDER' })}
          />
        </div>
      </div>
    </div>
  );
};