import React, { Fragment, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ViolationMiniCards } from './mini-cards/ViolationMiniCards';
import { getViolationStats, IViolationStats } from '@/api/violation.ts';
import { ViolationList } from '@/pages/violation/ViolationList';
import { Container } from '@/components';
import { FormattedMessage } from 'react-intl';

const ViolationPage = () => {
  const [stats, setStats] = useState<IViolationStats>();

  const fetchStats = () => {
    getViolationStats().then(setStats);
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return (
    <Fragment>
      <Container>
        <div className="grid gap-5 lg:gap-7.5">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-xl text-gray-800">
              <FormattedMessage id="SIDEBAR.MENU.VIOLATION.VIOLATION" />
            </h3>
            <Link
              to="/violation/add"
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium text-sm"
            >
              <FormattedMessage id="SIDEBAR.MENU.VIOLATION.ADD_VIOLATION" />
            </Link>
          </div>
          <ViolationMiniCards stats={stats} />
          <ViolationList fetchStats={fetchStats} />
        </div>
      </Container>
    </Fragment>
  );
};

export { ViolationPage };
