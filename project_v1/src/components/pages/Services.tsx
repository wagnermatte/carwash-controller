import React, { useState } from 'react';
import { Wrench, Plus, Search, Edit, Trash2, Clock, DollarSign } from 'lucide-react';
import { UserRole } from '../../App';

interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: number; // em minutos
  category: 'basic' | 'complete' | 'premium';
  active: boolean;
}

interface ServicesProps {
  userRole: UserRole;
}

const Services: React.FC<ServicesProps> = ({ userRole }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');

  const mockServices: Service[] = [
    { id: '1', name: 'Lavagem Simples', description: 'Lavagem externa básica com sabão neutro', price: 25.00, duration: 30, category: 'basic', active: true },
    { id: '2', name: 'Lavagem Completa', description: 'Lavagem externa e interna com aspiração', price: 45.00, duration: 60, category: 'complete', active: true },
    { id: '3', name: 'Lavagem Premium', description: 'Lavagem completa + enceramento + pneu pretinho', price: 80.00, duration: 90, category: 'premium', active: true },
    { id: '4', name: 'Apenas Aspiração', description: 'Limpeza interna com aspiração profissional', price: 20.00, duration: 20, category: 'basic', active: true },
    { id: '5', name: 'Higienização Interna', description: 'Limpeza profunda dos bancos e carpetes', price: 60.00, duration: 75, category: 'complete', active: false },
  ];

  const getCategoryBadge = (category: string) => {
    switch (category) {
      case 'basic':
        return <span className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-800 rounded-full">Básico</span>;
      case 'complete':
        return <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">Completo</span>;
      case 'premium':
        return <span className="px-2 py-1 text-xs font-medium bg-purple-100 text-purple-800 rounded-full">Premium</span>;
      default:
        return null;
    }
  };

  const getStatusBadge = (active: boolean) => {
    return active ? (
      <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">Ativo</span>
    ) : (
      <span className="px-2 py-1 text-xs font-medium bg-red-100 text-red-800 rounded-full">Inativo</span>
    );
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h${mins > 0 ? ` ${mins}min` : ''}`;
    }
    return `${mins}min`;
  };

  const filteredServices = mockServices.filter(service => {
    const matchesSearch = service.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         service.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterCategory === 'all' || service.category === filterCategory;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Serviços</h1>
          <p className="text-gray-600">Gerencie os tipos de serviço oferecidos</p>
        </div>
        {(userRole === 'admin' || userRole === 'wash_team') && (
          <button className="bg-gradient-to-r from-emerald-500 to-emerald-600 text-white px-6 py-3 rounded-lg font-medium hover:from-emerald-600 hover:to-emerald-700 transition-all shadow-lg flex items-center space-x-2">
            <Plus className="h-5 w-5" />
            <span>Novo Serviço</span>
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                placeholder="Buscar serviços..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              />
            </div>
            <div className="flex items-center space-x-2">
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              >
                <option value="all">Todas as Categorias</option>
                <option value="basic">Básico</option>
                <option value="complete">Completo</option>
                <option value="premium">Premium</option>
              </select>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
          {filteredServices.map((service) => (
            <div key={service.id} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-all">
              <div className="flex justify-between items-start mb-4">
                <div className="flex-shrink-0 h-10 w-10">
                  <div className="h-10 w-10 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-lg flex items-center justify-center">
                    <Wrench className="h-5 w-5 text-white" />
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {getCategoryBadge(service.category)}
                  {getStatusBadge(service.active)}
                </div>
              </div>

              <h3 className="text-lg font-semibold text-gray-900 mb-2">{service.name}</h3>
              <p className="text-sm text-gray-600 mb-4">{service.description}</p>

              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <DollarSign className="h-4 w-4 text-green-600" />
                  <span className="text-lg font-bold text-green-600">
                    R$ {service.price.toFixed(2)}
                  </span>
                </div>
                <div className="flex items-center space-x-2 text-gray-600">
                  <Clock className="h-4 w-4" />
                  <span className="text-sm">{formatDuration(service.duration)}</span>
                </div>
              </div>

              {(userRole === 'admin' || userRole === 'wash_team') && (
                <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                  <div className="flex items-center space-x-2">
                    <button className="text-blue-600 hover:text-blue-800 transition-colors p-1">
                      <Edit className="h-4 w-4" />
                    </button>
                    <button className="text-red-600 hover:text-red-800 transition-colors p-1">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <button className="text-sm text-emerald-600 hover:text-emerald-800 font-medium">
                    Ver Detalhes
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        {filteredServices.length === 0 && (
          <div className="text-center py-12">
            <Wrench className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">Nenhum serviço encontrado</h3>
            <p className="mt-1 text-sm text-gray-500">Tente ajustar os filtros de busca.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Services;