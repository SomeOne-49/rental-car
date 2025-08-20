import { Container } from '@/components/container';
import { Toolbar, ToolbarActions, ToolbarHeading } from '@/partials/toolbar';
import { PageNavbar } from '@/pages/account';
import { ViolationTypeForm } from './ViolationTypeForm';
import { useParams } from 'react-router';
import { useEffect, useState, useRef } from 'react';
import { CircularProgress } from '@mui/material';
import {
  createViolationType,
  getViolationTypeById,
  IViolationTypeTableData,
  updateViolationType
} from '@/api/violation-type';
import axios, { AxiosError } from 'axios';
import { useSnackbar } from 'notistack';
import { ResponseModel } from '@/api/response';
import { FormattedMessage, useIntl } from 'react-intl';
import { useAppRouting } from '@/routing/useAppRouting';

const AddViolationType = () => {
  const navigate = useAppRouting();
  const { id } = useParams();
  const [type, setType] = useState<IViolationTypeTableData | undefined>(undefined);
  const { enqueueSnackbar } = useSnackbar();
  const intl = useIntl();
  const [isLoading, setIsLoading] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (id) {
      getViolationTypeById(id).then((response) => {
        setType(response.result);
      });
    }
  }, [id]);

  const handleSubmit = async (data: FormData) => {
    setIsLoading(true);
    try {
      const res =
        type && type.id
          ? await updateViolationType(type.id, data)
          : await createViolationType(data);
      enqueueSnackbar(res.message, {
        variant: 'success'
      });
      navigate('/violation/violation-type/list');
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const axiosError = error as AxiosError<ResponseModel<never>>;
        enqueueSnackbar(axiosError.response?.data.message || 'An error occurred', {
          variant: 'error'
        });
      } else {
        enqueueSnackbar(intl.formatMessage({ id: 'SNACKBAR.DEFAULT_ERROR' }), {
          variant: 'error'
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleFormSubmit = () => {
    if (formRef.current) {
      formRef.current.requestSubmit();
    }
  };

  const Actions = () => (
    <ToolbarActions>
      <button
        type="button"
        className="text-red-700 hover:text-white border bg-red-100 border-red-700 hover:bg-red-800 focus:ring-4 focus:outline-none focus:ring-red-300 font-medium rounded-lg text-xs px-5 py-2.5 text-center me-2 mb-2 dark:border-red-500 dark:text-red-500 dark:hover:text-white dark:hover:bg-red-600 dark:focus:ring-red-900"
        onClick={() => navigate(-1)}
        disabled={isLoading}
      >
        <FormattedMessage id="COMMON.DISCARD" defaultMessage="Discard" />
      </button>
      <button
        type="button"
        onClick={handleFormSubmit}
        disabled={isLoading}
        className="focus:outline-none text-white bg-green-500 w-40 hover:bg-green-800 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-xs px-5 py-2.5 me-2 mb-2 dark:bg-green-600 dark:hover:bg-green-700 dark:focus:ring-green-800"
      >
        {isLoading ? (
          <>
            <CircularProgress size={16} color="inherit" className="mr-2" />
            <FormattedMessage id="COMMON.SAVING" defaultMessage="Saving..." />
          </>
        ) : (
          <FormattedMessage
            id={type ? 'COMMON.SAVE' : 'COMMON.ADD'}
            defaultMessage={type ? 'Save' : 'Add'}
          />
        )}
      </button>
    </ToolbarActions>
  );

  return (
    <>
      <PageNavbar />

      {id && !type ? (
        <div className="flex justify-center items-center">
          <CircularProgress />
        </div>
      ) : (
        <Container>
          <Toolbar>
            <ToolbarHeading>
              <h1 className="text-xl font-medium leading-none text-gray-900">
                <FormattedMessage
                  id={type ? 'VIOLATION_TYPE.EDIT.TITLE' : 'VIOLATION_TYPE.ADD.TITLE'}
                />
              </h1>
            </ToolbarHeading>
            <Actions />
          </Toolbar>

          <div className="xl:w-[60rem] mx-auto">
            <ViolationTypeForm ref={formRef} type={type} onSubmit={handleSubmit} />
          </div>

          <div className="flex justify-end pt-6">
            <Actions />
          </div>
        </Container>
      )}
    </>
  );
};

export { AddViolationType };
