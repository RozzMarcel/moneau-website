import React, { useState, useEffect } from 'react';
import { ShieldAlert, AlertTriangle, BarChart2, History, Plus, X } from 'lucide-react';
import Risks from './Risks';
import NewRisk from './NewRisk';
import RiskMatrix from './RiskMatrix';
import RiskHistory from './RiskHistory';

interface RiskManagementProps {
  project: any;
}

function RiskManagement({ project }: RiskManagementProps) {
  const [showNewRisk, setShowNewRisk] = useState(false);
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Listen for navigation events to close modals
  useEffect(() => {
    const handleNavigation = () => {
      setActiveModal(null);
    };

    // Listen for custom navigation events
    window.addEventListener('riskManagementNavClick', handleNavigation);
    
    return () => {
      window.removeEventListener('riskManagementNavClick', handleNavigation);
    };
  }, []);

  const handleCloseModal = () => {
    setActiveModal(null);
  };

  const sections = [
    { 
      id: 'new-risk', 
      name: 'New Risk Control Measure', 
      icon: Plus,
      description: 'Add new risk control measures',
      color: 'bg-green-500/10 text-green-500 border-green-500/20'
    },
    { 
      id: 'register', 
      name: 'Risk Register', 
      icon: ShieldAlert,
      description: 'View and manage project risks',
      color: 'bg-blue-500/10 text-blue-500 border-blue-500/20'
    },
    { 
      id: 'matrix', 
      name: 'Risk Matrix', 
      icon: BarChart2,
      description: 'Analyze risk impact and probability',
      color: 'bg-purple-500/10 text-purple-500 border-purple-500/20'
    },
    { 
      id: 'history', 
      name: 'Risk History', 
      icon: History,
      description: 'Track changes to risk controls',
      color: 'bg-orange-500/10 text-orange-500 border-orange-500/20'
    }
  ];

  const renderModalContent = () => {
    switch (activeModal) {
      case 'new-risk':
        return (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-gray-900 rounded-xl w-full max-w-4xl h-[90vh] relative overflow-hidden">
              <div className="p-6 border-b border-gray-700">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-white flex items-center">
                    <Plus className="h-5 w-5 mr-2 text-monaco-bronze" />
                    New Risk Control Measure
                  </h2>
                  <button
                    onClick={handleCloseModal}
                    className="text-gray-400 hover:text-white"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>
              <div className="p-6 overflow-y-auto" style={{ height: 'calc(90vh - 80px)' }}>
                <NewRisk
                  projectId={project.id}
                  onClose={handleCloseModal}
                  onSuccess={() => {
                    setRefreshTrigger(prev => prev + 1);
                    handleCloseModal();
                  }}
                />
              </div>
            </div>
          </div>
        );
      case 'register':
        return (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-gray-900 rounded-xl w-full max-w-6xl h-[90vh] relative overflow-hidden">
              <div className="p-6 border-b border-gray-700">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-white flex items-center">
                    <ShieldAlert className="h-5 w-5 mr-2 text-monaco-bronze" />
                    Risk Register
                  </h2>
                  <button
                    onClick={handleCloseModal}
                    className="text-gray-400 hover:text-white"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>
              <div className="p-6 h-full overflow-y-auto">
                <Risks key={refreshTrigger} />
              </div>
            </div>
          </div>
        );
      case 'matrix':
        return (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-gray-900 rounded-xl w-full max-w-4xl h-[90vh] relative overflow-hidden">
              <div className="p-6 border-b border-gray-700">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-white flex items-center">
                    <BarChart2 className="h-5 w-5 mr-2 text-monaco-bronze" />
                    Risk Matrix
                  </h2>
                  <button
                    onClick={handleCloseModal}
                    className="text-gray-400 hover:text-white"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>
              <div className="p-6 h-full overflow-y-auto">
                <RiskMatrix />
              </div>
            </div>
          </div>
        );
      case 'history':
        return (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-gray-900 rounded-xl w-full max-w-6xl h-[90vh] relative overflow-hidden">
              <div className="p-6 border-b border-gray-700">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-white flex items-center">
                    <History className="h-5 w-5 mr-2 text-monaco-bronze" />
                    Risk History
                  </h2>
                  <button
                    onClick={handleCloseModal}
                    className="text-gray-400 hover:text-white"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>
              <div className="p-6 h-full overflow-y-auto">
                <RiskHistory />
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div>
      <div className="bg-gray-900 rounded-xl p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center">
              <AlertTriangle className="h-5 w-5 mr-2 text-monaco-bronze" />
              Risk Management
            </h2>
            <p className="text-gray-400 mt-1">Manage and track project risks</p>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-6">
          {sections.map(item => (
            <button
              key={item.id}
              onClick={() => setActiveModal(item.id)}
              className="relative p-6 rounded-lg border transition-all duration-200 text-left group border-gray-700 hover:border-gray-600"
            >
              <div className="flex flex-col space-y-4">
                <div className={`p-3 rounded-lg ${item.color} w-fit transition-colors group-hover:bg-opacity-20`}>
                  <item.icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-white text-lg font-medium">{item.name}</h3>
                  <p className="text-sm text-gray-400 mt-2">{item.description}</p>
                </div>
              </div>
            </button>
          ))}
        </div>

        <div className="mt-8 text-center text-gray-400 py-12">
          <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-gray-600" />
          <h3 className="text-lg font-medium text-white mb-2">Risk Management</h3>
          <p>Select a section above to get started with risk management</p>
        </div>
      </div>

      {/* Modal Windows */}
      {renderModalContent()}
    </div>
  );
}

export default RiskManagement;