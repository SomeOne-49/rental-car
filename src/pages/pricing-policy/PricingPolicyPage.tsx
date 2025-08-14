import { Container } from '@/components';
import React, { Fragment } from 'react';
import { FormattedMessage } from 'react-intl';
import { PricingPolicyList } from './PricingPolicyList';

const PricingPolicyPage = () => {
  return (
    <Fragment>
      <Container>
        <div className="grid gap-5 lg:gap-7.5">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-xl text-gray-800">
              <FormattedMessage id="PRICING_POLICY.PAGE.TITLE" defaultMessage="Pricing Policies" />
            </h3>
          </div>
          <PricingPolicyList />
        </div>
      </Container>
    </Fragment>
  );
};

export { PricingPolicyPage };
