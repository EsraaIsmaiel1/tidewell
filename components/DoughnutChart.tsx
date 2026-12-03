import React from 'react';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

const DoughnutChart = (accounts: DoughnutChartProps) => {
  const data = {
    datasets: [
      {
        label: 'Banks',
        data: [100, 200, 300],
        backgroundColor: ['#0B6B5D', '#17A38A', '#7FD8C4'],
        borderWidth: 0, // default white separators would glare in dark mode
      },
    ],
    labels: ['Bank 1', 'Bank 2', 'Bank 3'],
  };
  return (
    <Doughnut
      data={data}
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
