import { Container } from '@/components/container';
import { Toolbar, ToolbarHeading } from '@/partials/toolbar';
import { PageNavbar } from '@/pages/account';
import { AddMaintenancePage } from './AddMaintenancePage';
import { useParams } from 'react-router';
import { useEffect, useState } from 'react';
import { CircularProgress } from '@mui/material';
import { getMaintenanceById, MaintenanceModel } from '@/api/maintenance';
import { FormattedMessage } from 'react-intl';
import { useAppRouting } from '@/routing/useAppRouting';

const AddMaintenance = () => {
  const navigate = useAppRouting();
  const navigatee = useAppRouting();
  const { id } = useParams();
  const [maintenance, setMaintenance] = useState<MaintenanceModel | undefined>(undefined);

  useEffect(() => {
    if (id) {
      getMaintenanceById(id).then((response) => {
        setMaintenance(response.data.result);
      });
    }
  }, [id]);

  return (
    <div className="pb-10">
      <PageNavbar />

      {id && !maintenance ? (
        <div className="flex justify-center items-center">
          <CircularProgress />
        </div>
      ) : (
        <Container>
          <Toolbar>
            <ToolbarHeading>
              <h1 className="text-xl font-medium leading-none text-gray-900">
                {maintenance ? (
                  <FormattedMessage id="MAINTENANCE.EDIT.TITLE" />
                ) : (
                  <FormattedMessage id="MAINTENANCE.ADD.TITLE" />
                )}
              </h1>
            </ToolbarHeading>
          </Toolbar>

          <AddMaintenancePage
            maintenance={maintenance}
            submitCallback={() => navigatee('/maintenance/maintenance')}
            cancelCallback={() => navigate(-1)}
          />
        </Container>
      )}
    </div>
  );
};

export { AddMaintenance };
