
import React from 'react';
import { Venture } from '../types';

interface ComparisonTableProps {
  ventures: Venture[];
}

const ComparisonTable: React.FC<ComparisonTableProps> = ({ ventures }) => {
    
    const metrics = [
        { label: 'Founder Fit Score', path: (v: Venture) => v.founderVetting.founderFitScoreFFS, higherIsBetter: true },
        { label: 'Antifragility Score', path: (v: Venture) => v.chaosAnalysis.compositeAntifragilityScore, higherIsBetter: true },
        { label: 'Market Timing Score', path: (v: Venture) => v.marketTiming.marketTimingScore, higherIsBetter: true },
        { label: 'Y1 Founder Income', path: (v: Venture) => v.financialProjection.targetFounderIncomeY1, higherIsBetter: true, format: 'currency' },
        { label: 'Monthly Burn', path: (v: Venture) => v.financialProjection.monthlyBurn, higherIsBetter: false, format: 'currency' },
        { label: 'Founder Workload (h/day)', path: (v: Venture) => v.automationPlan.humanLaborHoursPerDay, higherIsBetter: false },
        { label: 'Automation %', path: (v: Venture) => v.automationPlan.automationPercent, higherIsBetter: true },
    ];

    const getValues = (metric: any) => ventures.map(v => metric.path(v));
    const findBestValue = (values: number[], higherIsBetter: boolean) => higherIsBetter ? Math.max(...values) : Math.min(...values);

    const formatValue = (value: number, format?: string) => {
        if (format === 'currency') {
            return `$${value.toLocaleString()}`;
        }
        return value.toString();
    }

  return (
    <div className="card-bg border border-color rounded-lg overflow-hidden">
      <table className="w-full text-sm text-left">
        <thead className="bg-background-tertiary">
          <tr>
            <th className="p-3 font-semibold text-primary">Metric</th>
            {ventures.map(v => (
              <th key={v.id} className="p-3 font-semibold text-primary text-center truncate">{v.ventureName}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {metrics.map(metric => {
            const values = getValues(metric);
            const bestValue = findBestValue(values, metric.higherIsBetter);
            return (
              <tr key={metric.label} className="border-t border-color">
                <td className="p-3 font-medium text-secondary">{metric.label}</td>
                {ventures.map((v, index) => {
                  const value = values[index];
                  const isBest = value === bestValue;
                  return (
                    <td key={v.id} className={`p-3 text-center font-semibold ${isBest ? 'text-accent-secondary' : 'text-primary'}`}>
                      {formatValue(value, metric.format)}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default ComparisonTable;