import React from 'react';

interface RiskMatrixProps {
  onCellClick?: (impact: number, probability: number) => void;
  selectedImpact?: number;
  selectedProbability?: number;
}

function RiskMatrix({ onCellClick, selectedImpact, selectedProbability }: RiskMatrixProps) {
  const impactLevels = [5, 4, 3, 2, 1];
  const probabilityLevels = [1, 2, 3, 4, 5];

  const getCellColor = (impact: number, probability: number) => {
    const severity = impact * probability;
    if (severity >= 15) return 'bg-red-500/30 text-white border border-red-500/50';
    if (severity >= 8) return 'bg-orange-500/30 text-white border border-orange-500/50';
    if (severity >= 4) return 'bg-yellow-500/30 text-white border border-yellow-500/50';
    return 'bg-green-500/30 text-white border border-green-500/50';
  };

  const isSelected = (impact: number, probability: number) => {
    return impact === selectedImpact && probability === selectedProbability;
  };

  return (
    <div className="bg-gray-800 rounded-lg p-6">
      <h3 className="text-lg font-medium text-white mb-4">Risk Matrix</h3>
      <div className="flex">
        {/* Y-axis Label */}
        <div className="flex flex-col justify-center mr-4">
          <span className="text-sm text-gray-400 -rotate-90 whitespace-nowrap">Impact</span>
        </div>

        <div>
          {/* Matrix Grid */}
          <div className="grid grid-cols-5 gap-1">
            {impactLevels.map(impact => (
              <React.Fragment key={impact}>
                {probabilityLevels.map(probability => (
                  <button
                    key={`${impact}-${probability}`}
                    onClick={() => onCellClick?.(impact, probability)}
                    className={`
                      w-16 h-16 rounded-lg flex items-center justify-center transition-all
                      ${getCellColor(impact, probability)}
                      ${isSelected(impact, probability) ? 'ring-2 ring-monaco-bronze scale-105' : ''}
                      hover:scale-105
                    `}
                  >
                    {impact * probability}
                  </button>
                ))}
              </React.Fragment>
            ))}
          </div>

          {/* X-axis Label */}
          <div className="flex justify-center mt-4">
            <span className="text-sm text-gray-400">Probability</span>
          </div>

          {/* Legend */}
          <div className="mt-6 grid grid-cols-2 gap-4">
            <div className="flex items-center">
              <div className="w-4 h-4 rounded bg-red-500/30 border border-red-500/50 mr-2" />
              <span className="text-sm text-gray-400">High Risk (≥15)</span>
            </div>
            <div className="flex items-center">
              <div className="w-4 h-4 rounded bg-orange-500/30 border border-orange-500/50 mr-2" />
              <span className="text-sm text-gray-400">Medium Risk (≥8)</span>
            </div>
            <div className="flex items-center">
              <div className="w-4 h-4 rounded bg-yellow-500/30 border border-yellow-500/50 mr-2" />
              <span className="text-sm text-gray-400">Low Risk (≥4)</span>
            </div>
            <div className="flex items-center">
              <div className="w-4 h-4 rounded bg-green-500/30 border border-green-500/50 mr-2" />
              <span className="text-sm text-gray-400">Very Low Risk (&lt;4)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RiskMatrix;