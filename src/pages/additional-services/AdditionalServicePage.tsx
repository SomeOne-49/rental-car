import { Container } from '@/components';
import { Fragment } from 'react';
import { FormattedMessage } from 'react-intl';
import { AdditionalServiceList } from './AdditionalServiceList';

interface AdditionalServicePageProps {
  type?: 'service' | 'insurance';
}

const AdditionalServicePage = ({ type = 'service' }: AdditionalServicePageProps) => {
  return (
    <Fragment>
      <Container>
        <div className="grid gap-5 lg:gap-7.5">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-xl text-gray-800">
              <FormattedMessage
                id={
                  type === 'insurance' ? 'INSURANCE.PAGE.TITLE' : 'ADDITIONAL_SERVICES.PAGE.TITLE'
                }
                defaultMessage={type === 'insurance' ? 'Insurance' : 'Additional Services'}
              />
            </h3>
          </div>
          <AdditionalServiceList type={type} />
        </div>
      </Container>
    </Fragment>
  );
};

export { AdditionalServicePage };
