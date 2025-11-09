import { create } from 'zustand';
import { Phase } from '../types/project';
import { revertProject1 } from '../utils/project';
import { supabase } from './supabase';

interface Project {
  id: string;
  name: string;
  description: string;
  startDate: string;
  duration: string;
  location: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

interface ProjectStore {
  projects: Project[];
  selectedProject: Project | null;
  phases: Phase[];
  loadProjects: () => Promise<void>;
  financialSummary: {
    budgeted: {
      opex: number;
      capex: number;
      total: number;
    };
    actual: {
      opex: number;
      capex: number;
      total: number;
    };
    variance: {
      opex: number;
      capex: number;
      total: number;
    };
  };
  addProject: (project: Project) => void;
  setSelectedProject: (project: Project | null) => void;
  saveProjectToDb: (project: Project) => Promise<void>;
  setPhases: (phases: Phase[]) => void;
  setFinancialSummary: (summary: ProjectStore['financialSummary']) => void;
  revertProject: (projectId: string) => void;
}

export const useProjectStore = create<ProjectStore>((set) => ({
  projects: Array(16).fill(null).map((_, i) => ({
    id: `slot-${i + 1}`,
    name: i === 0 ? 'TEST 1' : `Project ${i + 1}`,
    description: "",
    startDate: "2024-02-15",
    duration: "18 months",
    location: "Monaco",
    status: "pending",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    createdBy: "system"
  })),
  selectedProject: null,
  phases: [],
  loadProjects: async () => {
    try {
      const { data: existingProjects } = await supabase
        .from('projects')
        .select('*')
        .order('created_at');

      if (existingProjects) {
        set(state => ({
          projects: state.projects.map(slot => {
            const dbProject = existingProjects.find(p => p.id === slot.id);
            return dbProject || slot;
          })
        }));
      }
    } catch (error) {
      console.error('Error loading projects:', error);
    }
  },
  financialSummary: {
    budgeted: { opex: 0, capex: 0, total: 0 },
    actual: { opex: 0, capex: 0, total: 0 },
    variance: { opex: 0, capex: 0, total: 0 }
  },
  addProject: (project) => set((state) => ({
    projects: state.projects.map(p => 
      p.id === project.id ? project : p
    )
  })),
  saveProjectToDb: async (project) => {
    try {
      const { error } = await supabase
        .from('projects')
        .upsert({
          id: project.id,
          name: project.name,
          description: project.description,
          start_date: project.startDate,
          duration: project.duration,
          location: project.location,
          status: project.status,
          created_by: project.createdBy
        });

      if (error) throw error;
    } catch (error) {
      console.error('Error saving project to database:', error);
      throw error;
    }
  },
  removeProject: (projectId) => set((state) => {
    const slotNumber = projectId.replace('slot-', '');
    const defaultProject = {
      id: projectId,
      name: `Project ${slotNumber}`,
      description: "",
      startDate: "2024-02-15",
      duration: "18 months",
      location: "Monaco",
      status: "pending",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: "system"
    };
    
    return {
      projects: state.projects.map(p => 
        p.id === projectId ? defaultProject : p
      )
    };
  }),
  setSelectedProject: (project) => set({ selectedProject: project }),
  setPhases: (phases) => set({ phases }),
  setFinancialSummary: (summary) => set({ financialSummary: summary }),
  revertProject: (projectId) => {
    if (projectId === 'slot-1') {
      const defaultData = revertProject1();
      // Reset all project data to initial state
      set({
        selectedProject: {
          id: 'slot-1',
          name: 'TEST 1',
          description: '',
          startDate: '2024-02-15',
          duration: '18 months',
          location: 'Monaco',
          status: 'pending',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          createdBy: 'system'
        },
        phases: defaultData.phases,
        financialSummary: {
          budgeted: { opex: 0, capex: 0, total: 0 },
          actual: { opex: 0, capex: 0, total: 0 },
          variance: { opex: 0, capex: 0, total: 0 }
        }
      });
      
      // Clear local storage
      localStorage.removeItem('projectPhasesData');
      localStorage.removeItem('professionalBudget');
      localStorage.removeItem('contractorBudget');
      localStorage.removeItem('professionalActual');
      localStorage.removeItem('contractorActual');
      localStorage.removeItem('projectDetails');
      localStorage.removeItem('stakeholderInfo');
      localStorage.removeItem('locationInfo');
      localStorage.removeItem('projectLocation');
      localStorage.removeItem('projectStakeholder');
    }
  }
}));