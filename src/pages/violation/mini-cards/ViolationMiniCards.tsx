import React, { useMemo } from 'react';
import clsx from 'clsx';
import { IViolationCardProps, IViolationStats } from '@/api/violation.ts';
import BlocksIcon from '@/assets/svg/BlocksIcon';
import { MaintenanceIcon } from '@/assets/svg';
import { useIntl } from 'react-intl';

const ViolationMiniCards = (props: { stats: IViolationStats | undefined }) => {
  const intl = useIntl();

  const metrics = useMemo(
    () => [
      {
        value: props?.stats?.total || 0,
        label: intl.formatMessage({ id: 'VIOLATION.STATS.TOTAL' }),
        textColor: 'text-white',
        bgColor: 'bg-blue-500',
        icon: <BlocksIcon />
      },
      {
        value: '$' + props?.stats?.totalAmount || 0,
        label: intl.formatMessage({ id: 'COMMON.TOTAL_AMOUNT' }),
        textColor: 'text-gray-800',
        icon: <MaintenanceIcon color="#FFA800" />
      },
      {
        value: '$' + props?.stats?.paidAmount || 0,
        label: intl.formatMessage({ id: 'COMMON.TOTAL_PAID' }),
        textColor: 'text-gray-800',
        icon: <MaintenanceIcon color="#50C878" />
      },
      {
        value: '$' + props?.stats?.unpaidAmount || 0,
        label: intl.formatMessage({ id: 'COMMON.TOTAL_UNPAID' }),
        textColor: 'text-gray-800',
        iconColor: 'bg-blue-500',
        icon: <MaintenanceIcon color="#FF0000" />
      }
    ],
    [props, intl]
  );

  const MetricCard: React.FC<IViolationCardProps> = ({ classNames, icon, label, value }) => (
    <div
      className={clsx(
        'card rounded-lg flex flex-col items-start hover:shadow-lg w-full md:flex-1',
        classNames?.root
      )}
    >
      <div className="flex gap-2 items-center">
        <div className={clsx('p-4 pb-2', classNames?.icon)}>{icon}</div>
        <p className={clsx('text-2xl font-semibold mt-1', classNames?.value)}>{value}</p>
      </div>
      <div className="p-6 py-4 relative">
        <div className="flex items-center justify-between">
          <p className={clsx('text-sm', classNames?.label)}>{label}</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex flex-wrap gap-4 w-full">
      {metrics.map((metric, index) => (
        <MetricCard
          key={index}
          classNames={{
            root: metric.bgColor,
            icon: metric.textColor,
            label: metric.textColor,
            value: metric.textColor
          }}
          icon={metric.icon}
          label={metric.label}
          value={metric.value}
        />
      ))}
    </div>
  );
};

export { ViolationMiniCards };
