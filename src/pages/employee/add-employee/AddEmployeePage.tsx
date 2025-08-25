import { InformationBlock } from './blocks';
import { EmployeeDto } from '@/api/employees';

export interface AddEmployeePageProps {
  employee?: EmployeeDto | undefined;
}

const AddEmployeePage = ({ employee }: AddEmployeePageProps) => {
  return (
    <div className="grid gap-5 lg:gap-7.5 xl:w-[60rem] mx-auto">
      <InformationBlock employee={employee} />
    </div>
  );
};

export { AddEmployeePage };
