import { IViolationTypeTableData } from '@/api/violation-type';
import { ViolationTypeForm } from './ViolationTypeForm';

export interface AddViolationTypePageProps {
  type?: IViolationTypeTableData;
}

const AddViolationTypePage = ({ type }: AddViolationTypePageProps) => {
  return (
    <div className="xl:w-[60rem] mx-auto">
      <ViolationTypeForm type={type} />
    </div>
  );
};

export { AddViolationTypePage };
