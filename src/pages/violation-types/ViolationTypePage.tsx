import React, { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { Container } from '@/components/container';
import { ViolationTypeList } from './ViolationTypeList.tsx';
import { FormattedMessage } from 'react-intl';

const ViolationTypePage = () => {
  return (
    <Fragment>
      <Container>
        <div className="grid gap-5 lg:gap-7.5">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-xl text-gray-800">
              <FormattedMessage id="VIOLATION_TYPE.LIST.TITLE" defaultMessage="Violation Types" />
            </h3>
            <Link
              to="/violation/violation-type/add"
              className="bg-blue-500 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium text-sm"
            >
              <FormattedMessage
                id="VIOLATION_TYPE.LIST.ADD_NEW"
                defaultMessage="New Violation Type"
              />
            </Link>
          </div>
          <ViolationTypeList />
        </div>
      </Container>
    </Fragment>
  );
};

export { ViolationTypePage };
