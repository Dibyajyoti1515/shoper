import { useEffect, useRef } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line, Bar, Pie } from 'react-chartjs-2';
import { Card } from './ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { BarChart3, LineChart, PieChart } from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export interface ChartData {
  labels: string[];
  data: number[];
  label?: string;
  secondaryData?: number[];
  secondaryLabel?: string;
}

interface ChartPanelProps {
  chartType: 'line' | 'bar' | 'pie';
  chartData: ChartData;
  onChartTypeChange: (type: 'line' | 'bar' | 'pie') => void;
}

export function ChartPanel({ chartType, chartData, onChartTypeChange }: ChartPanelProps) {
  const getChartData = () => {
    const baseColors = {
      primary: 'rgba(32, 201, 151, 1)',
      primaryLight: 'rgba(32, 201, 151, 0.2)',
      secondary: 'rgba(99, 102, 241, 1)',
      secondaryLight: 'rgba(99, 102, 241, 0.2)',
    };

    if (chartType === 'pie') {
      return {
        labels: chartData.labels,
        datasets: [
          {
            label: chartData.label || 'Data',
            data: chartData.data,
            backgroundColor: [
              'rgba(32, 201, 151, 0.8)',
              'rgba(99, 102, 241, 0.8)',
              'rgba(251, 191, 36, 0.8)',
              'rgba(239, 68, 68, 0.8)',
              'rgba(168, 85, 247, 0.8)',
            ],
            borderColor: [
              'rgba(32, 201, 151, 1)',
              'rgba(99, 102, 241, 1)',
              'rgba(251, 191, 36, 1)',
              'rgba(239, 68, 68, 1)',
              'rgba(168, 85, 247, 1)',
            ],
            borderWidth: 2,
          },
        ],
      };
    }

    const datasets = [
      {
        label: chartData.label || 'Data',
        data: chartData.data,
        backgroundColor: chartType === 'line' ? baseColors.primaryLight : baseColors.primary,
        borderColor: baseColors.primary,
        borderWidth: 2,
        fill: chartType === 'line',
        tension: 0.4,
      },
    ];

    if (chartData.secondaryData) {
      datasets.push({
        label: chartData.secondaryLabel || 'Secondary Data',
        data: chartData.secondaryData,
        backgroundColor: chartType === 'line' ? baseColors.secondaryLight : baseColors.secondary,
        borderColor: baseColors.secondary,
        borderWidth: 2,
        fill: chartType === 'line',
        tension: 0.4,
      });
    }

    return {
      labels: chartData.labels,
      datasets,
    };
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          usePointStyle: true,
          padding: 15,
        },
      },
      tooltip: {
        mode: 'index' as const,
        intersect: false,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        padding: 12,
        cornerRadius: 8,
      },
    },
    scales: chartType !== 'pie' ? {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.05)',
        },
      },
      x: {
        grid: {
          display: false,
        },
      },
    } : undefined,
  };

  const data = getChartData();

  const renderChart = () => {
    switch (chartType) {
      case 'line':
        return <Line data={data} options={options} />;
      case 'bar':
        return <Bar data={data} options={options} />;
      case 'pie':
        return <Pie data={data} options={options} />;
      default:
        return <Line data={data} options={options} />;
    }
  };

  return (
    <Card className="p-6 h-full flex flex-col shadow-medium">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold">Analytics Dashboard</h3>
        <Select value={chartType} onValueChange={(value: any) => onChartTypeChange(value)}>
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder="Chart type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="line">
              <div className="flex items-center gap-2">
                <LineChart className="w-4 h-4" />
                <span>Line</span>
              </div>
            </SelectItem>
            <SelectItem value="bar">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4" />
                <span>Bar</span>
              </div>
            </SelectItem>
            <SelectItem value="pie">
              <div className="flex items-center gap-2">
                <PieChart className="w-4 h-4" />
                <span>Pie</span>
              </div>
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="flex-1 min-h-[300px]">
        {renderChart()}
      </div>
      <div className="mt-4 p-4 bg-muted rounded-lg">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-xs text-muted-foreground mb-1">Total</p>
            <p className="text-lg font-bold text-primary">
              ${chartData.data.reduce((a, b) => a + b, 0).toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground mb-1">Average</p>
            <p className="text-lg font-bold">
              ${Math.round(chartData.data.reduce((a, b) => a + b, 0) / chartData.data.length).toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground mb-1">Peak</p>
            <p className="text-lg font-bold">
              ${Math.max(...chartData.data).toLocaleString()}
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}
