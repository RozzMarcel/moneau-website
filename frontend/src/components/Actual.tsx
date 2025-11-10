import React, { useState, useEffect } from 'react';
import { Receipt, Building2 } from 'lucide-react';
import { professionalActual, contractorActual } from '../data/financial';
import { ActualItem } from '../types/financial';
import { useProjectStore } from '../lib/store';

function Actual() {
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [professionalItems, setProfessionalItems] = useState<ActualItem[]>(professionalActual);
  const [contractorItems, setContractorItems] = useState<ActualItem[]>(contractorActual);
  const setFinancialSummary = useProjectStore(state => state.setFinancialSummary);
  
  // Load saved data on component mount
  useEffect(() => {
    const savedProfessional = localStorage.getItem('professionalActual');
    const savedContractor = localStorage.getItem('contractorActual');
    if (savedProfessional) setProfessionalItems(JSON.parse(savedProfessional));
    if (savedContractor) setContractorItems(JSON.parse(savedContractor));
  }, []);

  // Sync budget values and descriptions from Budget component
  useEffect(() => {
    const budgetProfessional = localStorage.getItem('professionalBudget');
    const budgetContractor = localStorage.getItem('contractorBudget');
    
    if (budgetProfessional) {
      const budget = JSON.parse(budgetProfessional);
      setProfessionalItems(prev => prev.map(item => {
        const budgetItem = budget.find(b => b.ref === item.ref);
        return {
          ...item,
          budget: budgetItem?.amount || 0,
          description: budgetItem?.description || item.description  // Sync description
        };
      }));
    }
    
    if (budgetContractor) {
      const budget = JSON.parse(budgetContractor);
      setContractorItems(prev => prev.map(item => {
        const budgetItem = budget.find(b => b.ref === item.ref);
        return {
          ...item,
          budget: budgetItem?.amount || 0,
          description: budgetItem?.description || item.description  // Sync description
        };
      }));
    }
  }, []);

  // Auto-save functionality
  useEffect(() => {
    if (hasUnsavedChanges) {
      const timeoutId = setTimeout(() => {
        localStorage.setItem('professionalActual', JSON.stringify(professionalItems));
        localStorage.setItem('contractorActual', JSON.stringify(contractorItems));
        setHasUnsavedChanges(false);
      }, 2000);
      return () => clearTimeout(timeoutId);
    }
  }, [hasUnsavedChanges, professionalItems, contractorItems]);

  // Update financial summary whenever values change
  useEffect(() => {
    const summary = {
      budgeted: {
        opex: professionalItems.reduce((sum, item) => sum + (item.budget || 0), 0),
        capex: contractorItems.reduce((sum, item) => sum + (item.budget || 0), 0),
        total: 0
      },
      actual: {
        opex: professionalItems.reduce((sum, item) => sum + (item.amount || 0), 0),
        capex: contractorItems.reduce((sum, item) => sum + (item.amount || 0), 0),
        total: 0
      },
      variance: { opex: 0, capex: 0, total: 0 }
    };

    summary.budgeted.total = summary.budgeted.opex + summary.budgeted.capex;
    summary.actual.total = summary.actual.opex + summary.actual.capex;
    summary.variance.opex = summary.actual.opex - summary.budgeted.opex;
    summary.variance.capex = summary.actual.capex - summary.budgeted.capex;
    summary.variance.total = summary.actual.total - summary.budgeted.total;

    setFinancialSummary(summary);
  }, [professionalItems, contractorItems, setFinancialSummary]);

  const handleInputChange = (type: 'professional' | 'contractor', ref: string, field: string, value: any) => {
    const setValue = (items: ActualItem[], setItems: React.Dispatch<React.SetStateAction<ActualItem[]>>) => {
      setItems(items.map(item =>
        item.ref === ref ? { ...item, [field]: value } : item
      ));
    };

    if (type === 'professional') {
      setValue(professionalItems, setProfessionalItems);
    } else {
      setValue(contractorItems, setContractorItems);
    }
    setHasUnsavedChanges(true);
  };

  return (
    <div className="space-y-8">
      {/* Save Status Indicator */}
      <div className={`fixed bottom-4 right-4 transition-opacity duration-300 ${hasUnsavedChanges ? 'opacity-100' : 'opacity-0'}`}>
        <div className="bg-monaco-bronze text-white px-4 py-2 rounded-lg shadow-lg flex items-center">
          <span className="animate-pulse mr-2">●</span>
          Saving changes...
        </div>
      </div>
      
      {/* Professional OPEX Actual Section */}
      <div className="bg-gray-900 rounded-xl p-6">
        <h2 className="text-xl font-bold mb-6 flex items-center text-white">
          <Receipt className="h-5 w-5 mr-2 text-monaco-bronze" />
          Professional OPEX Actual
        </h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-700">
            <thead className="bg-gray-800">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Ref</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Description</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-400 uppercase tracking-wider">Company</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-400 uppercase tracking-wider">Budget €</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-400 uppercase tracking-wider">Amount</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-400 uppercase tracking-wider">Difference €</th>
              </tr>
            </thead>
            <tbody className="bg-gray-800 divide-y divide-gray-700">
              {professionalItems.map((item) => (
                <tr key={item.ref}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{item.ref}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">
                    {item.description.toLowerCase().includes('other') ? (
                      <input
                        type="text"
                        className="w-full bg-gray-700 border-gray-600 rounded-lg px-3 py-1 focus:ring-monaco-bronze focus:border-monaco-bronze text-white"
                        value={item.description}
                        onChange={(e) => handleInputChange('professional', item.ref, 'description', e.target.value)}
                        placeholder="Enter description"
                      />
                    ) : (
                      item.description
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                    <input
                      type="text"
                      className="w-full bg-gray-700 border-gray-600 rounded-lg focus:ring-monaco-bronze focus:border-monaco-bronze text-white"
                      value={item.company}
                      onChange={(e) => handleInputChange('professional', item.ref, 'company', e.target.value)}
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300 text-center">
                    €{(item.budget || 0).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300 text-right">
                    <input
                      type="number"
                      min="0"
                      className="w-full bg-gray-700 border-gray-600 rounded-lg focus:ring-monaco-bronze focus:border-monaco-bronze text-white text-right"
                      value={item.amount || 0}
                      onChange={(e) => handleInputChange('professional', item.ref, 'amount', parseFloat(e.target.value))}
                    />
                  </td>
                  <td className={`px-6 py-4 whitespace-nowrap text-sm text-center ${
                    ((item.amount || 0) - (item.budget || 0)) > 0 ? 'text-red-500' : 'text-green-500'
                  }`}>
                    €{Math.abs((item.amount || 0) - (item.budget || 0)).toLocaleString()}
                  </td>
                </tr>
              ))}
              <tr className="bg-gray-900 font-bold">
                <td colSpan={5} className="px-6 py-4 whitespace-nowrap text-sm text-right text-white">Total:</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-white">
                  €{professionalItems.reduce((sum, item) => sum + (Number(item.amount) || 0), 0).toLocaleString()}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Contractor CAPEX Actual Section */}
      <div className="bg-gray-900 rounded-xl p-6">
        <h2 className="text-xl font-bold mb-6 flex items-center text-white">
          <Building2 className="h-5 w-5 mr-2 text-monaco-bronze" />
          Contractor CAPEX Actual
        </h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-700">
            <thead className="bg-gray-800">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Ref</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Description</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-400 uppercase tracking-wider">Company</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-400 uppercase tracking-wider">Budget €</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-400 uppercase tracking-wider">Amount</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-400 uppercase tracking-wider">Difference €</th>
              </tr>
            </thead>
            <tbody className="bg-gray-800 divide-y divide-gray-700">
              {contractorItems.map((item) => (
                <tr key={item.ref}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{item.ref}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">
                    {item.description.toLowerCase().includes('other') ? (
                      <input
                        type="text"
                        className="w-full bg-gray-700 border-gray-600 rounded-lg px-3 py-1 focus:ring-monaco-bronze focus:border-monaco-bronze text-white"
                        value={item.description}
                        onChange={(e) => handleInputChange('contractor', item.ref, 'description', e.target.value)}
                        placeholder="Enter description"
                      />
                    ) : (
                      item.description
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                    <input
                      type="text"
                      className="w-full bg-gray-700 border-gray-600 rounded-lg focus:ring-monaco-bronze focus:border-monaco-bronze text-white"
                      value={item.company}
                      onChange={(e) => handleInputChange('contractor', item.ref, 'company', e.target.value)}
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300 text-center">
                    €{(item.budget || 0).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300 text-right">
                    <input
                      type="number"
                      min="0"
                      className="w-full bg-gray-700 border-gray-600 rounded-lg focus:ring-monaco-bronze focus:border-monaco-bronze text-white text-right"
                      value={item.amount || 0}
                      onChange={(e) => handleInputChange('contractor', item.ref, 'amount', parseFloat(e.target.value))}
                    />
                  </td>
                  <td className={`px-6 py-4 whitespace-nowrap text-sm text-center ${
                    ((item.amount || 0) - (item.budget || 0)) > 0 ? 'text-red-500' : 'text-green-500'
                  }`}>
                    €{Math.abs((item.amount || 0) - (item.budget || 0)).toLocaleString()}
                  </td>
                </tr>
              ))}
              <tr className="bg-gray-900 font-bold">
                <td colSpan={5} className="px-6 py-4 whitespace-nowrap text-sm text-right text-white">Total:</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-white">
                  €{contractorItems.reduce((sum, item) => sum + (Number(item.amount) || 0), 0).toLocaleString()}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Combined Total Section */}
      <div className="bg-gray-900 rounded-xl p-6">
        <div className="flex justify-end">
          <div className="bg-gray-800 rounded-lg px-8 py-4">
            <div className="flex items-center justify-between space-x-8">
              <div>
                <p className="text-sm text-gray-400 mb-1">OPEX Total</p>
                <p className="text-lg font-bold text-white">
                  €{professionalItems.reduce((sum, item) => sum + (Number(item.amount) || 0), 0).toLocaleString()}
                </p>
              </div>
              <div className="w-px h-12 bg-gray-700"></div>
              <div>
                <p className="text-sm text-gray-400 mb-1">CAPEX Total</p>
                <p className="text-lg font-bold text-white">
                  €{contractorItems.reduce((sum, item) => sum + (Number(item.amount) || 0), 0).toLocaleString()}
                </p>
              </div>
              <div className="w-px h-12 bg-gray-700"></div>
              <div>
                <p className="text-sm text-gray-400 mb-1">Combined Total</p>
                <p className="text-xl font-bold text-monaco-bronze">
                  €{(
                    professionalItems.reduce((sum, item) => sum + (Number(item.amount) || 0), 0) +
                    contractorItems.reduce((sum, item) => sum + (Number(item.amount) || 0), 0)
                  ).toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Actual