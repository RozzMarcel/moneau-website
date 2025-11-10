import { useState, useEffect } from 'react';
import { Receipt, Building2 } from 'lucide-react';
import { professionalBudget, contractorBudget, professionalActual, contractorActual } from '../data/financial';
import { BudgetItem, ActualItem } from '../types/financial';
import { useProjectStore } from '../lib/store';
import ConfirmDialog from './ConfirmDialog';

function Budget() {
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [professionalItems, setProfessionalItems] = useState<BudgetItem[]>(professionalBudget);
  const [contractorItems, setContractorItems] = useState<BudgetItem[]>(contractorBudget);
  const [editingDescription, setEditingDescription] = useState<{type: string, ref: string} | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    type: 'professional' | 'contractor';
    ref: string;
  } | null>(null);
  const setFinancialSummary = useProjectStore(state => state.setFinancialSummary); 
  
  // Load saved data on component mount
  useEffect(() => {
    const savedProfessional = localStorage.getItem('professionalBudget');
    const savedContractor = localStorage.getItem('contractorBudget');

    if (savedProfessional) setProfessionalItems(JSON.parse(savedProfessional));
    if (savedContractor) setContractorItems(JSON.parse(savedContractor));
  }, []);

  // Auto-save functionality
  useEffect(() => {
    if (hasUnsavedChanges) {
      const timeoutId = setTimeout(() => {
        localStorage.setItem('professionalBudget', JSON.stringify(professionalItems));
        localStorage.setItem('contractorBudget', JSON.stringify(contractorItems));
        setHasUnsavedChanges(false);
      }, 2000);
      return () => clearTimeout(timeoutId);
    }
  }, [hasUnsavedChanges, professionalItems, contractorItems]);

  // Update financial summary whenever values change
  useEffect(() => {
    const summary = {
      budgeted: {
        opex: professionalItems.reduce((sum, item) => sum + (item.amount || 0), 0),
        capex: contractorItems.reduce((sum, item) => sum + (item.amount || 0), 0),
        total: 0
      },
      actual: {
        opex: 0,
        capex: 0,
        total: 0
      },
      variance: {
        opex: 0,
        capex: 0,
        total: 0
      }
    };

    // Load actual values from localStorage
    const savedProfessionalActual = localStorage.getItem('professionalActual');
    const savedContractorActual = localStorage.getItem('contractorActual');

    if (savedProfessionalActual) {
      const actualItems = JSON.parse(savedProfessionalActual);
      summary.actual.opex = actualItems.reduce((sum, item) => sum + (item.amount || 0), 0);
    }

    if (savedContractorActual) {
      const actualItems = JSON.parse(savedContractorActual);
      summary.actual.capex = actualItems.reduce((sum, item) => sum + (item.amount || 0), 0);
    }

    summary.budgeted.total = summary.budgeted.opex + summary.budgeted.capex;
    summary.actual.total = summary.actual.opex + summary.actual.capex;
    summary.variance.opex = summary.actual.opex - summary.budgeted.opex;
    summary.variance.capex = summary.actual.capex - summary.budgeted.capex;
    summary.variance.total = summary.actual.total - summary.budgeted.total;

    setFinancialSummary(summary);
  }, [professionalItems, contractorItems, setFinancialSummary]);

  const handleDescriptionClick = (type: 'professional' | 'contractor', ref: string) => {
    setConfirmDialog({ isOpen: true, type, ref });
  };

  const handleConfirmEdit = () => {
    if (confirmDialog) {
      setEditingDescription({ type: confirmDialog.type, ref: confirmDialog.ref });
      setConfirmDialog(null);
    }
  };

  const handleCancelEdit = () => {
    setConfirmDialog(null);
  };

  const handleDescriptionChange = (type: 'professional' | 'contractor', ref: string, value: string) => {
    setHasUnsavedChanges(true);
    
    if (type === 'professional') {
      // Update Budget
      setProfessionalItems(prevItems =>
        prevItems.map(item =>
          item.ref === ref ? { ...item, description: value } : item
        )
      );
      
      // Sync to Actual
      const savedActual = localStorage.getItem('professionalActual');
      if (savedActual) {
        const actualItems = JSON.parse(savedActual);
        const updatedActual = actualItems.map((item: ActualItem) => 
          item.ref === ref ? { ...item, description: value } : item
        );
        localStorage.setItem('professionalActual', JSON.stringify(updatedActual));
      }
    } else {
      // Update Budget
      setContractorItems(prevItems =>
        prevItems.map(item =>
          item.ref === ref ? { ...item, description: value } : item
        )
      );
      
      // Sync to Actual
      const savedActual = localStorage.getItem('contractorActual');
      if (savedActual) {
        const actualItems = JSON.parse(savedActual);
        const updatedActual = actualItems.map((item: ActualItem) => 
          item.ref === ref ? { ...item, description: value } : item
        );
        localStorage.setItem('contractorActual', JSON.stringify(updatedActual));
      }
    }
  };

  const handleDescriptionBlur = () => {
    setEditingDescription(null);
  };

  const handleAmountChange = (type: 'professional' | 'contractor', ref: string, value: string) => {
    const newValue = value === '' ? 0 : Math.max(Number(value) || 0, 0);
    
    // Update budget items
    if (type === 'professional') {
      setProfessionalItems(prevItems => {
        const updatedItems = prevItems.map(item =>
          item.ref === ref ? { ...item, amount: newValue } : item
        );
        // Update budget reference in actual items
        const savedActual = localStorage.getItem('professionalActual');
        const actualItems = savedActual ? JSON.parse(savedActual) : professionalActual;
        const updatedActual = actualItems.map(item => 
          item.ref === ref ? { ...item, budget: newValue } : item
        );
        localStorage.setItem('professionalActual', JSON.stringify(updatedActual));
        return updatedItems;
      });
    } else {
      setContractorItems(prevItems => {
        const updatedItems = prevItems.map(item =>
          item.ref === ref ? { ...item, amount: newValue } : item
        );
        // Update budget reference in actual items
        const savedActual = localStorage.getItem('contractorActual');
        const actualItems = savedActual ? JSON.parse(savedActual) : contractorActual;
        const updatedActual = actualItems.map(item => 
          item.ref === ref ? { ...item, budget: newValue } : item
        );
        localStorage.setItem('contractorActual', JSON.stringify(updatedActual));
        return updatedItems;
      });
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
      
      {/* Professional OPEX Budget Section */}
      <div className="bg-gray-900 rounded-xl p-6">
        <h2 className="text-xl font-bold mb-6 flex items-center text-white">
          <Receipt className="h-5 w-5 mr-2 text-monaco-bronze" />
          Professional OPEX Budget
        </h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-700">
            <thead className="bg-gray-800">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Ref</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Description</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">Amount €</th>
              </tr>
            </thead>
            <tbody className="bg-gray-800 divide-y divide-gray-700">
              {professionalItems.map((item) => (
                <tr key={item.ref}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{item.ref}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">
                    {editingDescription?.type === 'professional' && editingDescription?.ref === item.ref ? (
                      <input
                        type="text"
                        className="w-full bg-gray-700 border border-monaco-bronze rounded-lg px-3 py-1 focus:ring-2 focus:ring-monaco-bronze focus:border-monaco-bronze text-white"
                        value={item.description}
                        onChange={(e) => handleDescriptionChange('professional', item.ref, e.target.value)}
                        onBlur={handleDescriptionBlur}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleDescriptionBlur();
                          if (e.key === 'Escape') handleDescriptionBlur();
                        }}
                        autoFocus
                        placeholder="Enter description"
                      />
                    ) : (
                      <span 
                        onClick={() => handleDescriptionClick('professional', item.ref)}
                        className="cursor-pointer hover:text-monaco-bronze transition-colors"
                        title="Click to edit description"
                      >
                        {item.description}
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                    <input
                      type="number"
                      min="0"
                      className="w-32 bg-gray-700 border-gray-600 rounded-lg focus:ring-monaco-bronze focus:border-monaco-bronze text-white text-right"
                      value={item.amount || ''}
                      onChange={(e) => handleAmountChange('professional', item.ref, e.target.value)}
                    />
                  </td>
                </tr>
              ))}
              <tr className="bg-gray-900 font-bold">
                <td colSpan={2} className="px-6 py-4 whitespace-nowrap text-sm text-right text-white">Total:</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-white">
                  €{professionalItems.reduce((sum, item) => sum + (item.amount || 0), 0).toLocaleString()}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Contractor CAPEX Budget Section */}
      <div className="bg-gray-900 rounded-xl p-6">
        <h2 className="text-xl font-bold mb-6 flex items-center text-white">
          <Building2 className="h-5 w-5 mr-2 text-monaco-bronze" />
          Contractor CAPEX Budget
        </h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-700">
            <thead className="bg-gray-800">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Ref</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Description</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">Amount €</th>
              </tr>
            </thead>
            <tbody className="bg-gray-800 divide-y divide-gray-700">
              {contractorItems.map((item) => (
                <tr key={item.ref}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{item.ref}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">
                    {editingDescription?.type === 'contractor' && editingDescription?.ref === item.ref ? (
                      <input
                        type="text"
                        className="w-full bg-gray-700 border border-monaco-bronze rounded-lg px-3 py-1 focus:ring-2 focus:ring-monaco-bronze focus:border-monaco-bronze text-white"
                        value={item.description}
                        onChange={(e) => handleDescriptionChange('contractor', item.ref, e.target.value)}
                        onBlur={handleDescriptionBlur}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleDescriptionBlur();
                          if (e.key === 'Escape') handleDescriptionBlur();
                        }}
                        autoFocus
                        placeholder="Enter description"
                      />
                    ) : (
                      <span 
                        onClick={() => handleDescriptionClick('contractor', item.ref)}
                        className="cursor-pointer hover:text-monaco-bronze transition-colors"
                        title="Click to edit description"
                      >
                        {item.description}
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                    <input
                      type="number"
                      min="0"
                      className="w-32 bg-gray-700 border-gray-600 rounded-lg focus:ring-monaco-bronze focus:border-monaco-bronze text-white text-right"
                      value={item.amount || ''}
                      onChange={(e) => handleAmountChange('contractor', item.ref, e.target.value)}
                    />
                  </td>
                </tr>
              ))}
              <tr className="bg-gray-900 font-bold">
                <td colSpan={2} className="px-6 py-4 whitespace-nowrap text-sm text-right text-white">Total:</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-white">
                  €{contractorItems.reduce((sum, item) => sum + (item.amount || 0), 0).toLocaleString()}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Total Budget Section */}
      <div className="bg-gray-900 rounded-xl p-6">
        <div className="flex justify-end">
          <div className="bg-gray-800 rounded-lg px-8 py-4">
            <div className="flex items-center justify-between space-x-8">
              <div>
                <p className="text-sm text-gray-400 mb-1">OPEX Total</p>
                <p className="text-lg font-bold text-white">
                  €{professionalItems.reduce((sum, item) => sum + (item.amount || 0), 0).toLocaleString()}
                </p>
              </div>
              <div className="w-px h-12 bg-gray-700"></div>
              <div>
                <p className="text-sm text-gray-400 mb-1">CAPEX Total</p>
                <p className="text-lg font-bold text-white">
                  €{contractorItems.reduce((sum, item) => sum + (item.amount || 0), 0).toLocaleString()}
                </p>
              </div>
              <div className="w-px h-12 bg-gray-700"></div>
              <div>
                <p className="text-sm text-gray-400 mb-1">Combined Total</p>
                <p className="text-xl font-bold text-monaco-bronze">
                  €{(
                    professionalItems.reduce((sum, item) => sum + (item.amount || 0), 0) +
                    contractorItems.reduce((sum, item) => sum + (item.amount || 0), 0)
                  ).toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Custom Confirmation Dialog */}
      <ConfirmDialog
        isOpen={confirmDialog?.isOpen || false}
        title="Project Manager"
        message="Are you sure you wish to edit this description? This will also update the description in the Actual section."
        onConfirm={handleConfirmEdit}
        onCancel={handleCancelEdit}
        confirmText="OK"
        cancelText="Cancel"
      />
    </div>
  );
}

export default Budget;