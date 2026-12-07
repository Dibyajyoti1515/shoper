import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface ChartPanelProps {
  chartType: string;
  chartData: {
    labels: string[];
    data: number[];
    label: string;
    secondaryData?: number[];
    secondaryLabel?: string;
  };
  onChartTypeChange: (type: string) => void;
}

const ChartPanel2 = ({ chartType, chartData, onChartTypeChange }: ChartPanelProps) => {
  return (
    <div className="h-full flex flex-col space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-foreground">{chartData.label}</h3>
        <Select value={chartType} onValueChange={onChartTypeChange}>
          <SelectTrigger className="w-32 h-8 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="line">Line</SelectItem>
            <SelectItem value="bar">Bar</SelectItem>
            <SelectItem value="pie">Pie</SelectItem>
            <SelectItem value="area">Area</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card className="flex-1 flex items-center justify-center bg-muted/20 border-dashed">
        <div className="text-center p-8">
          <p className="text-sm text-muted-foreground">
            {chartData.labels.length > 0 
              ? `${chartData.labels.length} data points` 
              : "Chart data will appear here"}
          </p>
          {chartData.labels.length > 0 && (
            <p className="text-xs text-muted-foreground mt-2">
              Type: {chartType}
            </p>
          )}
        </div>
      </Card>
    </div>
  );
};

export default ChartPanel2;
