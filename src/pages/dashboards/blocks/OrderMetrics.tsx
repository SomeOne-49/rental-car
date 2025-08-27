import React, { useState, useEffect, useMemo } from 'react';
import ApexChart from 'react-apexcharts';
import { ApexOptions } from 'apexcharts';
import {
  getReservationMetrics,
  ReservationMetricsData,
  ReservationMetricsParams
} from '@/api/reservations';
import { format } from 'date-fns';
import { FormattedMessage, useIntl } from 'react-intl';
import { MoveVertical } from 'lucide-react';

type PeriodFilter = 'year' | 'month' | 'week';

const OrderMetrics: React.FC = () => {
  const intl = useIntl();
  const [data, setData] = useState<ReservationMetricsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState<PeriodFilter>('month');

  useEffect(() => {
    fetchData();
  }, [selectedPeriod]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const params: ReservationMetricsParams = { period: selectedPeriod };
      const result = await getReservationMetrics(params);
      setData(result);
    } catch (error) {
      console.error('Error fetching reservation metrics:', error);
    } finally {
      setLoading(false);
    }
  };

  const chartData = useMemo(() => {
    if (!data?.metricsOverTime) return [];

    return [
      {
        name: intl.formatMessage({ id: 'DASHBOARD.ORDER_METRICS.ORDERS' }),
        data: data.metricsOverTime.map((metric) => ({
          x: new Date(metric.date).getTime(),
          y: metric.count
        }))
      }
    ];
  }, [data, intl]);

  const chartOptions: ApexOptions = useMemo(() => {
    const formatDate = (timestamp: number) => {
      switch (selectedPeriod) {
        case 'year':
          return format(new Date(timestamp), 'MMM yyyy');
        case 'month':
          return format(new Date(timestamp), 'MMM d');
        case 'week':
          return format(new Date(timestamp), 'MMM d');
        default:
          return format(new Date(timestamp), 'MMM d');
      }
    };

    return {
      chart: {
        type: 'line',
        height: 300,
        toolbar: {
          show: false
        },
        background: 'transparent',
        fontFamily: 'inherit'
      },
      colors: ['#5271FF'],
      fill: {
        type: 'gradient',
        gradient: {
          shade: 'light',
          type: 'vertical',
          shadeIntensity: 0.25,
          gradientToColors: ['rgba(82, 113, 255, 0.1)'],
          inverseColors: false,
          opacityFrom: 0.4,
          opacityTo: 0.1,
          stops: [0, 100]
        }
      },
      stroke: {
        width: 3,
        curve: 'smooth'
      },
      grid: {
        show: true,
        borderColor: '#F1F5F9',
        strokeDashArray: 0,
        position: 'back'
      },
      dataLabels: {
        enabled: false
      },
      markers: {
        size: 0,
        strokeWidth: 0,
        hover: {
          size: 6,
          sizeOffset: 3
        }
      },
      xaxis: {
        type: 'datetime',
        labels: {
          formatter: (value: string) => {
            return formatDate(parseInt(value));
          },
          style: {
            colors: '#94A3B8',
            fontSize: '12px',
            fontWeight: '400'
          }
        },
        axisBorder: {
          show: false
        },
        axisTicks: {
          show: false
        },
        crosshairs: {
          show: false
        }
      },
      yaxis: {
        min: 0,
        forceNiceScale: true,
        labels: {
          formatter: (value: number) => Math.round(value).toString(),
          style: {
            colors: '#94A3B8',
            fontSize: '12px',
            fontWeight: '400'
          }
        }
      },
      tooltip: {
        enabled: true,
        custom: ({ series, seriesIndex, dataPointIndex, w }) => {
          const value = series[seriesIndex][dataPointIndex];
          const timestamp = w.globals.seriesX[seriesIndex][dataPointIndex];
          const formattedDate = formatDate(timestamp);
          const ordersLabel = intl.formatMessage({ id: 'DASHBOARD.ORDER_METRICS.ORDERS' });

          return `
            <div class="bg-white shadow-lg rounded-lg p-3 border border-gray-200">
              <div class="text-xs text-gray-600 mb-1">${formattedDate}</div>
              <div class="text-sm font-semibold text-gray-900">${ordersLabel}: ${value}</div>
            </div>
          `;
        }
      },
      legend: {
        show: false
      }
    };
  }, [selectedPeriod, intl]);

  const handlePeriodChange = (period: PeriodFilter) => {
    setSelectedPeriod(period);
  };

  if (loading) {
    return (
      <div className="card">
        <div className="card-body">
          <div className="animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
            <div className="h-3 bg-gray-200 rounded w-1/6 mb-6"></div>
            <div className="h-64 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid lg:grid-cols-12 gap-5">
      <div className="col-span-4">
        {/* Metrics Cards */}
        <div className="flex flex-col gap-7">
          <div className="grid lg:grid-cols-2 gap-4">
            {/* Revenue Card */}
            <div className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl px-4 py-7 text-white">
              <div className="flex items-center justify-between mb-5">
                <div className="h-12 w-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                  <MoveVertical />
                </div>
              </div>
              <div className="text-3xl font-bold mb-5">
                {data?.totalRevenue ? `${Math.round(data.totalRevenue / 1000)}k` : '0'}
              </div>
              <div className="text-white text-opacity-80 ">
                <FormattedMessage id="DASHBOARD.ORDER_METRICS.REVENUE" />
              </div>
            </div>

            {/* AVG Order VAL Card */}
            <div className="bg-gradient-to-br from-pink-500 to-red-500 rounded-xl px-4 py-7 text-white">
              <div className="flex items-center justify-between mb-5">
                <div className="h-12 w-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                  <MoveVertical />
                </div>
              </div>
              <div className="text-3xl font-bold mb-5">{data?.averageRevenue || '0'}</div>
              <div className="text-white text-opacity-80 ">
                <FormattedMessage id="DASHBOARD.ORDER_METRICS.AVG_ORDER_VAL" />
              </div>
            </div>
          </div>

          {/* Orders Card */}
          <div className="bg-white border border-gray-200 rounded-xl p-4">
            <div className="flex items-center justify-between mb-5">
              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                <MoveVertical />
              </div>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-5">{data?.total || '0'}</div>
            <div className="text-gray-500">
              <FormattedMessage id="DASHBOARD.ORDER_METRICS.ORDERS" />
            </div>
          </div>
        </div>
      </div>
      <div className="card col-span-8">
        <div className="card-body">
          {/* Header */}
          <div className="flex items-start justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-1">
                <FormattedMessage id="DASHBOARD.ORDER_METRICS.TITLE" />
              </h3>
              <p className="text-sm text-gray-500">
                <FormattedMessage id="DASHBOARD.ORDER_METRICS.ORDERS" />
              </p>
            </div>

            {/* Period Filter Buttons */}
            <div className="flex items-center gap-1">
              {(['year', 'month', 'week'] as PeriodFilter[]).map((period) => (
                <button
                  key={period}
                  onClick={() => handlePeriodChange(period)}
                  className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                    selectedPeriod === period
                      ? 'bg-gray-900 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  <FormattedMessage id={`DASHBOARD.ORDER_METRICS.FILTER.${period.toUpperCase()}`} />
                </button>
              ))}
            </div>
          </div>

          {/* Chart */}
          {data?.metricsOverTime && data.metricsOverTime.length > 0 ? (
            <div style={{ height: '300px' }}>
              <ApexChart options={chartOptions} series={chartData} type="line" height="100%" />
            </div>
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-500">
              <FormattedMessage id="DASHBOARD.ORDER_METRICS.NO_DATA" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export { OrderMetrics };
