import { MaintenanceModel } from '@/api/maintenance';
import { FormattedMessage } from 'react-intl';
import { MaintenanceFormComponent } from '../components';

export interface AddMaintenancePageProps {
  maintenance?: MaintenanceModel;
  submitCallback?: () => void;
  cancelCallback?: () => void;
}

const AddMaintenancePage = ({
  maintenance,
  submitCallback,
  cancelCallback
}: AddMaintenancePageProps) => {
  return (
    <div className="grid gap-5 lg:gap-7.5 xl:w-[60rem] mx-auto">
      <div className="card pb-2.5">
        <div className="card-header" id="maintenance_settings">
          <h3 className="card-title">
            <FormattedMessage id="SIDEBAR.MENU.MAINTENANCE.MAINTENANCE" />
          </h3>
        </div>

        <div className="card-body grid gap-5">
          <MaintenanceFormComponent
            maintenance={maintenance}
            showReservationSearch={true}
            submitCallback={submitCallback}
            cancelCallback={cancelCallback}
          />
        </div>
      </div>
    </div>
  );
};

export { AddMaintenancePage };
