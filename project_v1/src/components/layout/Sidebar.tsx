import React from 'react';
import { 
  LayoutDashboard, 
  Car, 
  Wrench, 
  Calendar, 
  FileText, 
  BarChart3, 
  Users, 
  Settings,
  Droplets
} from 'lucide-react';
import { UserRole } from '../../App';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  userRole: UserRole;
}

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['dealership', 'wash_team', 'admin'] },
  { id: 'vehicles', label: 'Veículos', icon: Car, roles: ['dealership', 'wash_team', 'admin'] },
  { id: 'services', label: 'Serviços', icon: Wrench, roles: ['dealership', 'wash_team', 'admin'] },
  { id: 'appointments', label: 'Agendamentos', icon: Calendar, roles: ['dealership', 'wash_team', 'admin'] },
  { id: 'service-orders', label: 'Ordens de Serviço', icon: FileText, roles: ['dealership', 'wash_team', 'admin'] },
  { id: 'reports', label: 'Relatórios', icon: BarChart3, roles: ['admin', 'wash_team'] },
  { id: 'users', label: 'Usuários', icon: Users, roles: ['admin'] },
  { id: 'settings', label: 'Configurações', icon: Settings, roles: ['dealership', 'wash_team', 'admin'] },
];

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, userRole }) => {
  const filteredMenuItems = menuItems.filter(item => item.roles.includes(userRole));

  return (
    <div className="bg-white w-64 shadow-xl flex flex-col">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-2 rounded-xl">
            <Droplets className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">CarWash Pro</h1>
            <p className="text-sm text-gray-500">Gestão Inteligente</p>
          </div>
        </div>
      </div>
      
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {filteredMenuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            
            return (
              <li key={item.id}>
                <button
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center px-4 py-3 text-left rounded-xl transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg'
                      : 'text-gray-700 hover:bg-gray-100 hover:text-blue-600'
                  }`}
                >
                  <Icon className={`h-5 w-5 mr-3 ${isActive ? 'text-white' : 'text-gray-500'}`} />
                  <span className="font-medium">{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
      
      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center space-x-3 px-4 py-2">
          <div className="w-2 h-2 bg-green-400 rounded-full"></div>
          <span className="text-sm text-gray-600">Sistema Online</span>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;