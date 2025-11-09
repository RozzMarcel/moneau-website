import React, { useState, useEffect } from 'react';
import { Plus, PenSquare, FolderOpen, Settings, ArrowLeft, FileText, Milestone, WalletCards, ClipboardList, CalendarClock, LayoutDashboard, Image, ShieldAlert } from 'lucide-react';
import Navigation from './Navigation';
import Logo from './Logo';
import Level1 from './Level1';
import ProjectInputs from './ProjectInputs';
import Reports from './Reports';
import Admin from './Admin';
import NewProject from './NewProject';
import Dashboard from './Dashboard';
import { useProjectStore } from '../lib/store';

interface ProjectsPageProps {
  onReset: () => void;
  onSelectProject: (project: any) => void;
}

function ProjectsPage({ onReset, onSelectProject }: ProjectsPageProps) {
  const [showNewProject, setShowNewProject] = useState(false);
  const [showNamePrompt, setShowNamePrompt] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [activeSection, setActiveSection] = useState('dashboard');
  const loadProjects = useProjectStore(state => state.loadProjects);
  const selectedProject = useProjectStore(state => state.selectedProject);
  const setSelectedProject = useProjectStore(state => state.setSelectedProject);
  const revertProject = useProjectStore(state => state.revertProject);
  const removeProject = useProjectStore(state => state.removeProject);
  const saveProjectToDb = useProjectStore(state => state.saveProjectToDb);
  const projects = useProjectStore(state => state.projects);

  useEffect(() => {
    loadProjects();
    
    // Remove test5 and test6 projects on component mount
    const projectsToRemove = projects.filter(p => 
      p.name.toLowerCase() === 'test5' || p.name.toLowerCase() === 'test6'
    );
    
    projectsToRemove.forEach(project => {
      removeProject(project.id);
    });
  }, []);
  // Find the first available slot number
  const getNextAvailableSlot = () => {
    for (let i = 1; i <= 16; i++) {
      const slotId = `slot-${i}`;
      // Check if this slot has been customized (not the default name)
      const slot = projectSlots.find(p => p.id === slotId);
      if (slot && slot.name === `Project ${i}`) {
        return i;
      }
    }
    return null;
  };

  const navItems = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'level2', name: 'Project Details', icon: PenSquare },
    { id: 'inputs', name: 'Project Inputs', icon: PenSquare, dropdownItems: [
      { id: 'phases', name: 'Project Phases', icon: Milestone, color: 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20' },
      { id: 'budget', name: 'Budget', icon: WalletCards, color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' },
      { id: 'actual', name: 'Actual', icon: ClipboardList, color: 'bg-amber-500/10 text-amber-500 border-amber-500/20' },
      { id: 'schedule', name: 'Project Schedule', icon: CalendarClock, color: 'bg-blue-500/10 text-blue-500 border-blue-500/20' }
    ] }, 
    { id: 'reports', name: 'Reports', icon: FileText },
    { id: 'risks', name: 'Risk Management', icon: ShieldAlert },
    { id: 'dataroom', name: 'Data Room', icon: FolderOpen, dropdownItems: [
      { id: 'photos', name: 'Photos', icon: Image, color: 'bg-blue-500/10 text-blue-500 border-blue-500/20' },
      { id: 'plans', name: 'Plans', icon: FileText, color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' },
      { id: 'permits', name: 'Permits', icon: FileText, color: 'bg-purple-500/10 text-purple-500 border-purple-500/20' },
      { id: 'quotes', name: 'Quotes', icon: FileText, color: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20' },
      { id: 'contracts', name: 'Contracts', icon: FileText, color: 'bg-red-500/10 text-red-500 border-red-500/20' },
      { id: 'invoices', name: 'Invoices', icon: FileText, color: 'bg-orange-500/10 text-orange-500 border-orange-500/20' },
      { id: 'correspondence', name: 'Correspondence', icon: FileText, color: 'bg-pink-500/10 text-pink-500 border-pink-500/20' },
      { id: 'administrative', name: 'Administrative', icon: FileText, color: 'bg-teal-500/10 text-teal-500 border-teal-500/20' }
    ] },
    { id: 'admin', name: 'Administration', icon: Settings }
  ];

  // Create project slots with Project 1 as template
  const projectSlots = Array.from({ length: 16 }, (_, index) => {
    return projects[index] || {
      id: `slot-${index + 1}`, 
      name: projects.find(p => p.id === `slot-${index + 1}`)?.name || `Project ${index + 1}`,
      description: "",
      startDate: "2024-02-15",
      duration: "18 months",
      location: "Monaco",
      status: "pending",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: "system"
    };
  });

  const handleProjectClick = async (index: number) => {
    const project = projectSlots[index];
    
    try {
      // Ensure project exists in database before selecting
      await saveProjectToDb(project);
    } catch (error) {
      console.error('Error saving project to database:', error);
      // Continue anyway - the project might already exist
    }
    
    onSelectProject(project);
  };

  const handleRevertProject = (projectId: string) => {
    revertProject(projectId);
  };

  const handleNewProject = () => {
    setShowNamePrompt(true);
  };

  const handleCreateProject = () => {
    if (!projectName.trim()) return;
    
    try {
      // Find the next available slot
      const nextSlot = getNextAvailableSlot();
      if (!nextSlot) {
        alert('No available project slots');
        return;
      }

      // Create the new project with the slot ID
      const newProject = {
        id: `slot-${nextSlot}`,
        name: projectName.trim(),
        description: `Created on ${new Date().toLocaleDateString()}`,
        startDate: "2024-02-15",
        duration: "18 months", 
        location: "Monaco",
        status: "active",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        createdBy: "system"
      };
      
      // Add/update the project in the store
      const { addProject } = useProjectStore.getState();
      addProject(newProject);
      
      // Close the modal first
      setShowNamePrompt(false);
      setProjectName('');
      
      // Then select the project to open it
      onSelectProject(newProject);
      
    } catch (error) {
      console.error('Error creating project:', error);
      alert('Failed to create project');
    }
  };

  const handleNavClick = (navId: string, dropdownId?: string) => {
    setActiveSection(dropdownId || navId);
  };

  if (selectedProject && activeSection) {
    const getComponent = () => {
      switch (activeSection) {
        case 'level2':
          return Level1;
        case 'reports':
          return Reports;
        case 'admin':
          return Admin;
        default:
          if (activeSection === 'inputs' || ['phases', 'budget', 'actual', 'schedule'].includes(activeSection)) {
            return ProjectInputs;
          }
          return Level1;
      }
    };

    const Component = getComponent();

    return (
      <div className="min-h-screen bg-gray-100">
        {/* Header with Back Button */}
        <div className="bg-white border-b fixed top-0 left-0 right-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center space-x-6">
                <button onClick={onReset}>
                  <Logo size="sm" variant="dark" />
                </button>
                <button
                  onClick={() => {
                    setSelectedProject(null);
                    setActiveSection('');
                  }}
                  className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
                >
                  <ArrowLeft className="h-5 w-5 mr-2" />
                  <span className="text-sm font-medium">Back to Projects</span>
                </button>
              </div>
              <h1 className="text-xl font-semibold text-gray-900">{selectedProject.name}</h1>
              <div className="w-32">
                {selectedProject.id === 'slot-1' && (
                  <button 
                    onClick={() => revertProject('slot-1')}
                    className="text-sm text-gray-600 hover:text-gray-900"
                  >
                    Revert Project
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Background Image */}
        <div className="fixed inset-0 z-0">
          <div 
            className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1497366216548-37526070297c?ixlib=rb-4.0.3&auto=format&fit=crop&w=2301&q=80')] bg-cover bg-center bg-fixed brightness-50"
          >
            <div className="absolute inset-0 bg-gray-900/75 backdrop-blur-[2px]"></div>
          </div>
        </div>

        {/* Navigation */}
        <Navigation
          items={navItems}
          activeSection={activeSection}
          onNavClick={handleNavClick}
        />

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10 mt-36">
          <Component 
            project={selectedProject} 
            section={activeSection} 
            onSectionChange={(section: string) => setActiveSection(section)} 
          />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Background Image */}
      <div 
        className="fixed inset-0 bg-[url('https://images.unsplash.com/photo-1497366754035-f200968a6e72?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2301&q=80')] bg-cover bg-center bg-fixed"
        style={{ willChange: 'transform' }}
      >
        <div className="absolute inset-0 bg-black/60"></div>
      </div>

      {/* Content */}
      <div className="relative z-10">
        {/* Header with Logo */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <button onClick={onReset}>
              <Logo size="md" variant="light" />
            </button>
            <button
              onClick={handleNewProject}
              className="inline-flex items-center px-6 py-3 border-2 border-monaco-bronze text-base font-medium rounded-lg text-white bg-monaco-bronze hover:bg-monaco-bronze-light transition-colors"
            >
              <Plus className="h-5 w-5 mr-2" />
              New Project
            </button>
          </div>
        </div>

        {/* Projects Grid */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-white">Projects</h2>
            <p className="mt-2 text-gray-300">Manage and track all your ongoing projects.</p>
          </div>
          <div className="grid grid-cols-4 gap-3">
            {projectSlots.map((project, index) => (
              <button
                key={project.id}
                onClick={() => handleProjectClick(index)}
                className="relative group overflow-hidden rounded-lg transition-all duration-300 bg-monaco-bronze/90 hover:bg-monaco-bronze h-16 flex items-center justify-center p-4 text-center"
              >
                <div className="text-white text-sm font-medium">
                  {project.name}
                </div>
                <div className="absolute inset-0 border border-white/20 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {showNewProject && (
        <NewProject onClose={() => setShowNewProject(false)} />
      )}

      {/* Project Name Prompt Modal */}
      {showNamePrompt && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-900 rounded-xl w-full max-w-md p-6 relative">
            <div className="mb-6">
              <h2 className="text-xl font-bold text-white">New Project</h2>
              <p className="text-gray-400 mt-1">Enter a name for your new project</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-200 mb-2">
                  Project Name
                </label>
                <input
                  type="text"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleCreateProject()}
                  className="w-full bg-gray-800 border-gray-700 rounded-lg focus:ring-monaco-bronze focus:border-monaco-bronze text-white"
                  placeholder="Enter project name"
                  autoFocus
                />
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowNamePrompt(false);
                  setProjectName('');
                }}
                className="px-4 py-2 text-gray-300 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateProject}
                disabled={!projectName.trim()}
                className="px-4 py-2 bg-monaco-bronze text-white rounded-lg hover:bg-monaco-bronze-light disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Create Project
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProjectsPage;