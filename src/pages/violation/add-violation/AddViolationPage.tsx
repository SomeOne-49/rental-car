import { ViolationModel } from '@/api/violation.ts';
import { FormattedMessage } from 'react-intl';
import { ViolationFormComponent } from '../components/index.ts';

export interface AddViolationPageProps {
  violation?: ViolationModel;
  submitCallback?: () => void;
  cancelCallback?: () => void;
}

const AddViolationPage = ({ violation, submitCallback, cancelCallback }: AddViolationPageProps) => {
  return (
    <div className="grid gap-5 lg:gap-7.5 xl:w-[60rem] mx-auto">
      <div className="card pb-2.5">
        <div className="card-header" id="violation_settings">
          <h3 className="card-title">
            <FormattedMessage id="SIDEBAR.MENU.VIOLATION.VIOLATION" />
          </h3>
        </div>

        <div className="card-body grid gap-5">
          <ViolationFormComponent
            violation={violation}
            showReservationSearch={true}
            submitCallback={submitCallback}
            cancelCallback={cancelCallback}
          />
        </div>
      </div>
    </div>
  );
};

export { AddViolationPage };
