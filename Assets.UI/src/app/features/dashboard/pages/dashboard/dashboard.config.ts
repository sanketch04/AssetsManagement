import { ChartConfiguration } from 'chart.js';

export const STATUS_COLORS: Record<string, string> = {
  Available: '#10b981',
  Assigned: '#3b82f6',
  UnderRepair: '#f59e0b',
  Retired: '#94a3b8',
};

export const STATUS_LABELS: Record<string, string> = {
  Available: 'Available',
  Assigned: 'Assigned',
  UnderRepair: 'Under Repair',
  Retired: 'Retired',
};

export const DOUGHNUT_OPTIONS: ChartConfiguration<'doughnut'>['options'] = {
  responsive: true,
  maintainAspectRatio: false,
  cutout: '64%',
  plugins: {
    legend: {
      position: 'bottom',
      labels: {
        usePointStyle: true,
        padding: 16,
        font: { size: 12 },
      },
    },
  },
};

export const BAR_OPTIONS: ChartConfiguration<'bar'>['options'] = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
  },
  scales: {
    y: {
      beginAtZero: true,
      ticks: { precision: 0 },
      grid: { color: '#f1f5f9' },
    },
    x: {
      grid: { display: false },
    },
  },
};
