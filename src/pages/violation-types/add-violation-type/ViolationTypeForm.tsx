import { IViolationTypeTableData } from '@/api/violation-type';
import { FormattedMessage, useIntl } from 'react-intl';
import React, { forwardRef } from 'react';

export interface ViolationTypeFormProps {
  type?: IViolationTypeTableData;
  onSubmit?: (data: FormData) => void;
  formId?: string;
}

// Forward ref to allow parent components to access form methods
const ViolationTypeForm = forwardRef<HTMLFormElement, ViolationTypeFormProps>(
  ({ type, onSubmit, formId = 'violation-type-form' }, ref) => {
    const intl = useIntl();

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const data = new FormData(e.target as HTMLFormElement);
      if (onSubmit) {
        onSubmit(data);
      }
    };

    return (
      <form id={formId} ref={ref} onSubmit={handleSubmit} className="grid gap-5 lg:gap-7.5">
        <div className="card">
          <div className="card-header" id="violation_settings">
            <h3 className="card-title">
              <FormattedMessage id="VIOLATION_TYPE.FORM.TITLE" />
            </h3>
          </div>
          <div className="card-body grid lg:grid-cols-2 gap-5">
            <div className="grid gap-2.5">
              <label className="form-label">
                <FormattedMessage id="VIOLATION_TYPE.FORM.FIELD.TITLE_EN" />
              </label>
              <input
                type="text"
                id="titleEn"
                name="titleEn"
                className="input"
                placeholder={intl.formatMessage({
                  id: 'VIOLATION_TYPE.FORM.FIELD.TITLE_EN.PLACEHOLDER'
                })}
                defaultValue={type?.title?.en}
                required
              />
            </div>

            <div className="grid gap-2.5">
              <label className="form-label">
                <FormattedMessage id="VIOLATION_TYPE.FORM.FIELD.TITLE_AR" />
              </label>
              <input
                type="text"
                id="titleAr"
                name="titleAr"
                className="input"
                placeholder={intl.formatMessage({
                  id: 'VIOLATION_TYPE.FORM.FIELD.TITLE_AR.PLACEHOLDER'
                })}
                defaultValue={type?.title?.ar}
                required
              />
            </div>

            <div className="grid gap-2.5">
              <label className="form-label">
                <FormattedMessage id="VIOLATION_TYPE.FORM.FIELD.TITLE_TR" />
              </label>
              <input
                type="text"
                id="titleTr"
                name="titleTr"
                className="input"
                placeholder={intl.formatMessage({
                  id: 'VIOLATION_TYPE.FORM.FIELD.TITLE_TR.PLACEHOLDER'
                })}
                defaultValue={type?.title?.tr}
                required
              />
            </div>

            <div className="grid gap-2.5">
              <label className="form-label">
                <FormattedMessage id="VIOLATION_TYPE.FORM.FIELD.CODE" />
              </label>
              <input
                type="text"
                id="code"
                name="code"
                className="input"
                placeholder={intl.formatMessage({
                  id: 'VIOLATION_TYPE.FORM.FIELD.CODE.PLACEHOLDER'
                })}
                defaultValue={type?.code}
                required
              />
            </div>
          </div>
        </div>
      </form>
    );
  }
);

ViolationTypeForm.displayName = 'ViolationTypeForm';

export { ViolationTypeForm };
