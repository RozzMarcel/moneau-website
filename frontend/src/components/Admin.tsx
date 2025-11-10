import { useState, useEffect } from 'react';
import { Users, Shield, UserPlus, Settings, AlertCircle, ChevronRight, Mail, Key, Database, Bell } from 'lucide-react';
import UserManagement from './UserManagement';
import RoleManagement from './RoleManagement';
import AdminApproval from './AdminApproval';

function Admin() {
  const [activeSection, setActiveSection] = useState('users');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasAccess, setHasAccess] = useState(true); // Default to true for local development

  useEffect(() => {
    // No authentication check needed for local development
    setHasAccess(true);
    setLoading(false);
  }, []);

  const sections = [
    {
      id: 'users',
      name: 'User Management',
      title: 'User Management',
      description: 'Manage users, invitations, and access control',
      icon: Users as React.ElementType,
      color: 'bg-blue-500/10 text-blue-500 border-blue-500/20'
    },
    {
      id: 'roles',
      name: 'Role Management',
      title: 'Role Management',
      description: 'Configure roles and permissions',
      icon: Shield as React.ElementType,
      color: 'bg-purple-500/10 text-purple-500 border-purple-500/20'
    },
    {
      id: 'approvals',
      name: 'Registration Requests',
      title: 'Registration Requests',
      description: 'Review and approve new user registrations',
      icon: UserPlus as React.ElementType,
      color: 'bg-green-500/10 text-green-500 border-green-500/20'
    },
    {
      id: 'settings',
      name: 'System Settings',
      title: 'System Settings',
      description: 'Configure system-wide settings and preferences',
      icon: Settings as React.ElementType,
      color: 'bg-orange-500/10 text-orange-500 border-orange-500/20'
    },
    {
      id: 'notifications',
      name: 'Notifications',
      title: 'Notifications',
      description: 'Manage email and system notifications',
      icon: Bell as React.ElementType,
      color: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20'
    },
    {
      id: 'database',
      name: 'Database',
      title: 'Database',
      description: 'Database backup and maintenance',
      icon: Database as React.ElementType,
      color: 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20'
    }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-monaco-bronze"></div>
      </div>
    );
  }

  if (error || !hasAccess) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="bg-red-500/10 text-red-500 p-4 rounded-lg border border-red-500/20 flex items-center">
          <AlertCircle className="h-5 w-5 mr-2" />
          {error || 'Access denied'}
        </div>
      </div>
    );
  }

  const renderContent = () => {
    switch (activeSection) {
      case 'users':
        return <UserManagement />;
      case 'roles':
        return <RoleManagement />;
      case 'approvals':
        return <AdminApproval />;
      case 'settings':
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-white mb-4">System Settings</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gray-700 rounded-lg p-4">
                <h4 className="text-white font-medium mb-2">Project Settings</h4>
                <p className="text-sm text-gray-400 mb-4">Configure default project settings</p>
                <button className="px-4 py-2 bg-monaco-bronze text-white rounded hover:bg-monaco-bronze-light transition-colors">
                  Configure
                </button>
              </div>
              <div className="bg-gray-700 rounded-lg p-4">
                <h4 className="text-white font-medium mb-2">Email Settings</h4>
                <p className="text-sm text-gray-400 mb-4">Configure email notifications</p>
                <button className="px-4 py-2 bg-monaco-bronze text-white rounded hover:bg-monaco-bronze-light transition-colors">
                  Configure
                </button>
              </div>
              <div className="bg-gray-700 rounded-lg p-4">
                <h4 className="text-white font-medium mb-2">Security Settings</h4>
                <p className="text-sm text-gray-400 mb-4">Manage authentication and security</p>
                <button className="px-4 py-2 bg-monaco-bronze text-white rounded hover:bg-monaco-bronze-light transition-colors">
                  Configure
                </button>
              </div>
              <div className="bg-gray-700 rounded-lg p-4">
                <h4 className="text-white font-medium mb-2">Integration Settings</h4>
                <p className="text-sm text-gray-400 mb-4">Configure third-party integrations</p>
                <button className="px-4 py-2 bg-monaco-bronze text-white rounded hover:bg-monaco-bronze-light transition-colors">
                  Configure
                </button>
              </div>
            </div>
          </div>
        );
      case 'notifications':
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-white mb-4">Notification Settings</h3>
            <div className="space-y-4">
              <div className="bg-gray-700 rounded-lg p-4 flex items-center justify-between">
                <div>
                  <h4 className="text-white font-medium">Email Notifications</h4>
                  <p className="text-sm text-gray-400">Send email alerts for important events</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" defaultChecked />
                  <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-monaco-bronze"></div>
                </label>
              </div>
              <div className="bg-gray-700 rounded-lg p-4 flex items-center justify-between">
                <div>
                  <h4 className="text-white font-medium">Project Updates</h4>
                  <p className="text-sm text-gray-400">Notify users about project changes</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" defaultChecked />
                  <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-monaco-bronze"></div>
                </label>
              </div>
              <div className="bg-gray-700 rounded-lg p-4 flex items-center justify-between">
                <div>
                  <h4 className="text-white font-medium">Task Reminders</h4>
                  <p className="text-sm text-gray-400">Send reminders for upcoming deadlines</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" defaultChecked />
                  <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-monaco-bronze"></div>
                </label>
              </div>
            </div>
          </div>
        );
      case 'database':
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-white mb-4">Database Management</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gray-700 rounded-lg p-4">
                <h4 className="text-white font-medium mb-2">Database Backup</h4>
                <p className="text-sm text-gray-400 mb-4">Create a backup of all project data</p>
                <button className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors">
                  Create Backup
                </button>
              </div>
              <div className="bg-gray-700 rounded-lg p-4">
                <h4 className="text-white font-medium mb-2">Restore Database</h4>
                <p className="text-sm text-gray-400 mb-4">Restore from a previous backup</p>
                <button className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors">
                  Restore
                </button>
              </div>
              <div className="bg-gray-700 rounded-lg p-4">
                <h4 className="text-white font-medium mb-2">Database Stats</h4>
                <div className="text-sm text-gray-300 space-y-2 mt-4">
                  <div className="flex justify-between">
                    <span>Total Projects:</span>
                    <span className="font-semibold">16</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Users:</span>
                    <span className="font-semibold">1</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Documents:</span>
                    <span className="font-semibold">0</span>
                  </div>
                </div>
              </div>
              <div className="bg-gray-700 rounded-lg p-4">
                <h4 className="text-white font-medium mb-2">Maintenance</h4>
                <p className="text-sm text-gray-400 mb-4">Run database optimization</p>
                <button className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 transition-colors">
                  Optimize
                </button>
              </div>
            </div>
          </div>
        );
      default:
        return (
          <div className="text-center text-gray-400 py-12">
            <p>Select a section to manage</p>
          </div>
        );
    }
  };

  return (
    <div className="bg-gray-900 rounded-xl p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center">
            <Settings className="h-5 w-5 mr-2 text-monaco-bronze" />
            Administration
          </h2>
          <p className="text-gray-400 mt-1">Manage system settings and user access</p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-6">
        {sections.map(item => (
          <button
            key={item.id}
            onClick={() => setActiveSection(item.id)}
            className={`
              relative p-6 rounded-lg border transition-all duration-200 text-left group
              ${activeSection === item.id
                ? 'border-monaco-bronze bg-monaco-bronze/10'
                : 'border-gray-700 hover:border-gray-600'
              }
            `}
          >
            <div className="flex flex-col space-y-4">
              <div className={`p-3 rounded-lg ${item.color} w-fit transition-colors group-hover:bg-opacity-20`}>
                <item.icon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-white text-lg font-medium">{item.name}</h3>
                <p className="text-sm text-gray-400 mt-2">{item.description}</p>
              </div>
              <div className="flex items-center justify-end mt-4">
                <ChevronRight className="h-5 w-5 text-gray-500 group-hover:text-monaco-bronze transition-colors" />
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Content Section */}
      <div className="mt-8 bg-gray-800 rounded-lg p-6">
        {renderContent()}
      </div>
    </div>
  );
}

export default Admin;