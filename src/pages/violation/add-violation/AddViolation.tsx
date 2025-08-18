import { Container } from '@/components/container';
import { Toolbar, ToolbarHeading } from '@/partials/toolbar';
import { PageNavbar } from '@/pages/account';
import { AddViolationPage } from './AddViolationPage';
import { useParams } from 'react-router';
import { useEffect, useState } from 'react';
import { CircularProgress } from '@mui/material';
import { getViolationById, ViolationModel } from '@/api/violation';
import { FormattedMessage } from 'react-intl';
import { useAppRouting } from '@/routing/useAppRouting';

const AddViolation = () => {
  const navigate = useAppRouting();
  const navigatee = useAppRouting();
  const { id } = useParams();
  const [violation, setViolation] = useState<ViolationModel | undefined>(undefined);

  useEffect(() => {
    if (id) {
      getViolationById(id).then((response) => {
        setViolation(response.data.result);
      });
    }
  }, [id]);

  return (
    <div className="pb-10">
      <PageNavbar />

      {id && !violation ? (
        <div className="flex justify-center items-center">
          <CircularProgress />
        </div>
      ) : (
        <Container>
          <Toolbar>
            <ToolbarHeading>
              <h1 className="text-xl font-medium leading-none text-gray-900">
                {violation ? (
                  <FormattedMessage id="VIOLATION.EDIT.TITLE" />
                ) : (
                  <FormattedMessage id="VIOLATION.ADD.TITLE" />
                )}
              </h1>
            </ToolbarHeading>
          </Toolbar>

          <AddViolationPage
            violation={violation}
            submitCallback={() => navigatee('/violation/violation')}
            cancelCallback={() => navigate(-1)}
          />
        </Container>
      )}
    </div>
  );
};

export { AddViolation };
