import React from 'react';
import { Car, Calendar, Clock, CheckCircle2, AlertCircle, TrendingUp } from 'lucide-react';
import StatsCard from '../ui/StatsCard';
import { UserRole } from '../../App';

interface DashboardProps {
  userRole: UserRole;
}

const Dashboard: React.FC<DashboardProps> = ({ userRole }) => {
  const getStatsForRole = () => {
    switch (userRole) {
      case 'dealership':
        return [
          { title: 'Veículos Cadastrados', value: '248', icon: Car, color: 'blue', trend: '+12%' },
          { title: 'Agendamentos Hoje', value: '18', icon: Calendar, color: 'emerald', trend: '+5%' },
          { title: 'Em Execução', value: '7', icon: Clock, color: 'amber', trend: '0%' },
          { title: 'Concluídos Hoje', value: '11', icon: CheckCircle2, color: 'green', trend: '+18%' },
        ];
      case 'wash_team':
        return [
          { title: 'Serviços Pendentes', value: '23', icon: AlertCircle, color: 'orange', trend: '+8%' },
          { title: 'Em Execução', value: '7', icon: Clock, color: 'blue', trend: '0%' },
          { title: 'Concluídos Hoje', value: '15', icon: CheckCircle2, color: 'green', trend: '+12%' },
          { title: 'Tempo Médio', value: '2.5h', icon: TrendingUp, color: 'purple', trend: '-15%' },
        ];
      case 'admin':
        return [
          { title: 'Total de Veículos', value: '1,247', icon: Car, color: 'blue', trend: '+22%' },
          { title: 'Serviços do Mês', value: '584', icon: Calendar, color: 'emerald', trend: '+15%' },
          { title: 'Receita Mensal', value: 'R$ 28.450', icon: TrendingUp, color: 'green', trend: '+8%' },
          { title: 'Concessionárias Ativas', value: '12', icon: CheckCircle2, color: 'purple', trend: '+2%' },
        ];
      default:
        return [];
    }
  };

  const stats = getStatsForRole();

  const recentActivities = [
    { id: 1, description: 'Veículo Honda Civic - Lavagem Completa finalizada', time: '5 min atrás', status: 'completed' },
    { id: 2, description: 'Novo agendamento - Toyota Corolla para amanhã 14:00', time: '12 min atrás', status: 'scheduled' },
    { id: 3, description: 'Veículo Ford Ka iniciou processo de lavagem', time: '18 min atrás', status: 'in_progress' },
    { id: 4, description: 'Ordem de serviço #1234 gerada automaticamente', time: '25 min atrás', status: 'generated' },
    { id: 5, description: 'Concessionária Premium cadastrou 3 novos veículos', time: '1 hora atrás', status: 'info' },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-100';
      case 'scheduled': return 'text-blue-600 bg-blue-100';
      case 'in_progress': return 'text-amber-600 bg-amber-100';
      case 'generated': return 'text-purple-600 bg-purple-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
        <p className="text-gray-600">Visão geral da sua operação de lavagem</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <StatsCard key={index} {...stat} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Atividades Recentes</h3>
            <div className="space-y-4">
              {recentActivities.map((activity) => (
                <div key={activity.id} className="flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className={`w-2 h-2 rounded-full mt-2 ${getStatusColor(activity.status).split(' ')[1]}`}></div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-900">{activity.description}</p>
                    <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Status dos Serviços</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Aguardando</span>
                <span className="text-sm font-medium text-gray-900">8</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-gray-400 h-2 rounded-full" style={{ width: '32%' }}></div>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Em Execução</span>
                <span className="text-sm font-medium text-gray-900">7</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-blue-500 h-2 rounded-full" style={{ width: '28%' }}></div>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Finalizados</span>
                <span className="text-sm font-medium text-gray-900">10</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-green-500 h-2 rounded-full" style={{ width: '40%' }}></div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white">
            <h3 className="text-lg font-semibold mb-2">Próximos Agendamentos</h3>
            <p className="text-blue-100 text-sm mb-4">Você tem 5 serviços agendados para as próximas 2 horas</p>
            <button className="bg-white text-blue-600 px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-50 transition-colors">
              Ver Agenda
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;