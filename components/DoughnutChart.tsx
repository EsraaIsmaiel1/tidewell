'use client';

import { ArcElement, Chart as ChartJS, Legend, Tooltip } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

import { formatAmount } from '@/lib/utils';

ChartJS.register(ArcElement, Tooltip, Legend);

// Brand tide shades, darkest first; repeats if there are more banks than colors.
const COLORS = ['#0B6B5D', '#17A38A', '#7FD8C4', '#0A3F38', '#4FD1B5'];

const DoughnutChart = ({ accounts }: DoughnutChartProps) => {
  const data = {
    datasets: [
      {
        label: 'Balance',
        data: accounts.map((account) => account.currentBalance),
        backgroundColor: accounts.map((_, i) => COLORS[i % COLORS.length]),
        borderWidth: 0, // default white separators would glare in dark mode
      },
    ],
    labels: accounts.map((account) => account.name),
  };

  // The canvas is invisible to screen readers, so describe the split in words.
  const summary = accounts.map((account) => `${account.name} ${formatAmount(account.currentBalance)}`).join(', ');

  return (
    <Doughnut
      data={data}
      role="img"
      aria-label={`Balance by bank: ${summary}`}
      options={{
        cutout: '60%',
        plugins: {
          legend: {
            display: false,
          },
        },
      }}
    />
  );
};

export default DoughnutChart;
