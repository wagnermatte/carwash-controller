import React, { useState } from 'react';
import { Calendar, Plus, Search, Filter, Clock, Car, User } from 'lucide-react';
import { UserRole } from '../../App';

interface Appointment {
  id: string;
  vehiclePlate: string;
  vehicleModel: string;
  serviceName: string;
  dealership: string;
  scheduledDate: string;
  scheduledTime: string;
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  estimatedDuration: number;
  price: number;
  notes?: string;
}

interface AppointmentsProps {
  userRole: UserRole;
}

const Appointments: React.FC<AppointmentsProps> = ({ userRole }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterDate, setFilterDate] = useState('today');

  const mockAppointments: Appointment[] = [
    {
      id: '1',
      vehiclePlate: 'ABC-1234',
      vehicleModel: 'Honda Civic',
      serviceName: 'Lavagem Completa',
      dealership: 'Honda Premium',
      scheduledDate: '2024-01-15',
      scheduledTime: '09:00',
      status: 'scheduled',
      estimatedDuration: 60,
      price: 45.00,
      notes: 'Cliente solicitou cuidado especial com os bancos de couro'
    },
    {
      id: '2',
      vehiclePlate: 'DEF-5678',
      vehicleModel: 'Toyota Corolla',
      serviceName: 'Lavagem Premium',
      dealership: 'Toyota Center',
      scheduledDate: '2024-01-15',
      scheduledTime: '10:30',
      status: 'in_progress',
      estimatedDuration: 90,
      price: 80.00
    },
    {
      id: '3',
      vehiclePlate: 'GHI-9012',
      vehicleModel: 'Ford Ka',
      serviceName: 'Lavagem Simples',
      dealership: 'Ford Premium',
      scheduledDate: '2024-01-15',
      scheduledTime: '14:00',
      status: 'completed',
      estimatedDuration: 30,
      price: 25.00
    },
    {
      id: '4',
      vehiclePlate: 'JKL-3456',
      vehicleModel: 'Chevrolet Onix',
      serviceName: 'Higienização Interna',
      dealership: 'Chevrolet Plus',
      scheduledDate: '2024-01-16',
      scheduledTime: '08:00',
      status: 'scheduled',
      estimatedDuration: 75,
      price: 60.00
    }
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'scheduled':
        return <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">Agendado</span>;
      case 'in_progress':
        return <span className="px-2 py-1 text-xs font-medium bg-amber-100 text-amber-800 rounded-full">Em Execução</span>;
      case 'completed':
        return <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">Concluído</span>;
      case 'cancelled':
        return <span className="px-2 py-1 text-xs font-medium bg-red-100 text-red-800 rounded-full">Cancelado</span>;
      default:
        return null;
    }
  };

  const getStatusActions = (appointment: Appointment) => {
    switch (appointment.status) {
      case 'scheduled':
        return userRole === 'wash_team' ? (
          <button className="bg-blue-600 text-white px-3 py-1 rounded-lg text-xs font-medium hover:bg-blue-700 transition-colors">
            Iniciar
          </button>
        ) : null;
      case 'in_progress':
        return userRole === 'wash_team' ? (
          <button className="bg-green-600 text-white px-3 py-1 rounded-lg text-xs font-medium hover:bg-green-700 transition-colors">
            Finalizar
          </button>
        ) : null;
      default:
        return null;
    }
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h${mins > 0 ? ` ${mins}min` : ''}`;
    }
    return `${mins}min`;
  };

  const filteredAppointments = mockAppointments.filter(appointment => {
    const matchesSearch = appointment.vehiclePlate.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         appointment.vehicleModel.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         appointment.serviceName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || appointment.status === filterStatus;
    
    let matchesDate = true;
    if (filterDate === 'today') {
      matchesDate = appointment.scheduledDate === '2024-01-15';
    } else if (filterDate === 'tomorrow') {
      matchesDate = appointment.scheduledDate === '2024-01-16';
    }
    
    return matchesSearch && matchesStatus && matchesDate;
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Agendamentos</h1>
          <p className="text-gray-600">Gerencie os agendamentos de serviços</p>
        </div>
        {userRole === 'dealership' && (
          <button className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:from-blue-600 hover:to-blue-700 transition-all shadow-lg flex items-center space-x-2">
            <Plus className="h-5 w-5" />
            <span>Novo Agendamento</span>
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                placeholder="Buscar por placa, modelo ou serviço..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Filter className="h-5 w-5 text-gray-400" />
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">Todos os Status</option>
                  <option value="scheduled">Agendado</option>
                  <option value="in_progress">Em Execução</option>
                  <option value="completed">Concluído</option>
                  <option value="cancelled">Cancelado</option>
                </select>
              </div>
              <div className="flex items-center space-x-2">
                <Calendar className="h-5 w-5 text-gray-400" />
                <select
                  value={filterDate}
                  onChange={(e) => setFilterDate(e.target.value)}
                  className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">Todas as Datas</option>
                  <option value="today">Hoje</option>
                  <option value="tomorrow">Amanhã</option>
                  <option value="week">Esta Semana</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="divide-y divide-gray-200">
          {filteredAppointments.map((appointment) => (
            <div key={appointment.id} className="p-6 hover:bg-gray-50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="flex-shrink-0">
                    <div className="h-12 w-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                      <Car className="h-6 w-6 text-white" />
                    </div>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {appointment.vehicleModel}
                      </h3>
                      <span className="text-sm font-mono text-gray-600 bg-gray-100 px-2 py-1 rounded">
                        {appointment.vehiclePlate}
                      </span>
                      {getStatusBadge(appointment.status)}
                    </div>
                    
                    <div className="flex items-center space-x-6 text-sm text-gray-600">
                      <div className="flex items-center space-x-1">
                        <User className="h-4 w-4" />
                        <span>{appointment.dealership}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Clock className="h-4 w-4" />
                        <span>{appointment.scheduledTime} • {formatDuration(appointment.estimatedDuration)}</span>
                      </div>
                      <div className="font-medium text-green-600">
                        R$ {appointment.price.toFixed(2)}
                      </div>
                    </div>
                    
                    <p className="mt-2 text-sm text-gray-900 font-medium">
                      {appointment.serviceName}
                    </p>
                    
                    {appointment.notes && (
                      <p className="mt-1 text-xs text-gray-500 bg-yellow-50 px-2 py-1 rounded">
                        📝 {appointment.notes}
                      </p>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">
                      {new Date(appointment.scheduledDate).toLocaleDateString('pt-BR')}
                    </p>
                    <p className="text-xs text-gray-500">
                      {appointment.scheduledTime}
                    </p>
                  </div>
                  {getStatusActions(appointment)}
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredAppointments.length === 0 && (
          <div className="text-center py-12">
            <Calendar className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">Nenhum agendamento encontrado</h3>
            <p className="mt-1 text-sm text-gray-500">Tente ajustar os filtros de busca.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Appointments;