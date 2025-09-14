import { Container } from '@/components/container';
// import { Toolbar, ToolbarActions, ToolbarHeading } from '@/layouts/demo1/toolbar';

import { DashboardContent, PeriodFilter } from '.';
import { FormattedMessage, useIntl } from 'react-intl';
import { useState } from 'react';
import { Toolbar, ToolbarActions, ToolbarHeading, ToolbarPageTitle } from '@/partials/toolbar';

const DashboardPage = () => {
  //Add filters state management
  const [selectedPeriod, setSelectedPeriod] = useState<PeriodFilter>('day');
  const intl = useIntl();
  return (
    <>
      <Container>
        <Toolbar>
          <ToolbarHeading>
            <ToolbarPageTitle text={intl.formatMessage({ id: 'SIDEBAR.MENU.DASHBOARD' })} />
          </ToolbarHeading>
          <ToolbarActions>
            <div className="px-4 py-2 flex items-center justify-between">
              <div className="flex items-center gap-1">
                {(['day', 'week', 'month', 'year'] as PeriodFilter[]).map((period) => (
                  <button
                    key={period}
                    onClick={() => setSelectedPeriod(period)}
                    className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                      selectedPeriod === period
                        ? 'bg-gray-900 text-white dark:bg-gray-300 dark:text-gray-900'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <FormattedMessage
                      id={`DASHBOARD.ORDER_METRICS.FILTER.${period.toUpperCase()}`}
                    />
                  </button>
                ))}
              </div>
            </div>
          </ToolbarActions>
        </Toolbar>

        <DashboardContent selectedPeriod={selectedPeriod} />
      </Container>
    </>
  );
};

export { DashboardPage };
