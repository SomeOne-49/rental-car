import { EmployeeList } from './blocks/index.ts';
import { Link } from 'react-router-dom';
import { FormattedMessage } from 'react-intl';

const EmployeePage = () => {
  return (
    <div className="grid gap-5 lg:gap-7.5">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-xl text-gray-800">
          <FormattedMessage id="EMPLOYEE.LIST.TITLE" />
        </h3>

        <Link to="/employees/add-employee">
          <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium text-sm ml-auto">
            <FormattedMessage id="EMPLOYEE.LIST.ADD_NEW" />
          </button>
        </Link>
      </div>
      <EmployeeList fetchEmployeeStats={() => {}} />
    </div>
  );
};

export { EmployeePage };
