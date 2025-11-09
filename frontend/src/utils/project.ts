import { Phase } from '../types/project';
import { phasesData } from '../data/phases';
import { professionalBudget, contractorBudget, professionalActual, contractorActual } from '../data/financial';

export const calculatePhaseCompletion = (phase: Phase): number => {
  const totalWeight = phase.subphases.reduce((sum, subphase) => sum + subphase.baseline, 0);
  if (totalWeight === 0) return 0;

  const weightedSum = phase.subphases.reduce((sum, subphase) => {
    const completedValue = Number(subphase.completed) || 0;
    const baselineValue = Number(subphase.baseline) || 0;
    return sum + ((completedValue * baselineValue) / 100);
  }, 0);

  return Math.round((weightedSum / totalWeight) * 100);
};

export const revertProject1 = () => {
  // Reset phases data
  localStorage.removeItem('projectPhasesData');
  localStorage.removeItem('projectPhasesData');
  
  // Reset financial data
  localStorage.removeItem('professionalBudget');
  localStorage.removeItem('contractorBudget');
  localStorage.removeItem('professionalActual');
  localStorage.removeItem('contractorActual');
  
  // Reset project details
  localStorage.removeItem('projectDetails');
  localStorage.removeItem('stakeholderInfo');
  localStorage.removeItem('locationInfo');
  localStorage.removeItem('projectLocation');
  localStorage.removeItem('projectStakeholder');
  
  // Return default data
  return {
    phases: phasesData.map(phase => ({
      ...phase,
      completion: 0,
      subphases: phase.subphases.map(subphase => ({
        ...subphase,
        completed: 0
      }))
    })),
    financial: {
      professionalBudget: professionalBudget.map(item => ({ ...item, amount: 0 })),
      contractorBudget: contractorBudget.map(item => ({ ...item, amount: 0 })),
      professionalActual: professionalActual.map(item => ({
        ...item,
        company: '',
        invoiceDate: '',
        invoiceNo: '',
        invoiceAmount: 0,
        paidDate: '',
        paidRef: '',
        paidAmount: 0
      })),
      contractorActual: contractorActual.map(item => ({
        ...item,
        company: '',
        invoiceDate: '',
        invoiceNo: '',
        invoiceAmount: 0,
        paidDate: '',
        paidRef: '',
        paidAmount: 0
      }))
    }
  };
};