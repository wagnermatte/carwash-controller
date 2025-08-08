import React, { useState } from 'react';
import { BarChart3, TrendingUp, Calendar, DollarSign, Car, Clock } from 'lucide-react';
import { UserRole } from '../../App';

interface ReportsProps {
  userRole: UserRole;
}

const Reports: React.FC<ReportsProps> = ({ userRole }) => {
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [selectedMetric, setSelectedMetric] = useState('revenue');

  // Dados mockados para demonstração
  const reportData = {
    revenue: {
      current: 28450,
      previous: 24200,
      growth: 17.6
    },
    services: {
      current: 584,
      previous: 512,
      growth: 14.1
    },
    avgTime: {
      current: 2.5,
      previous: 2.8,
      growth: -10.7
    },
    vehicles: {
      current: 1247,
      previous: 1180,
      growth: 5.7
    }
  };

  const servicesByType = [
    { name: 'Lavagem Simples', count: 245, percentage: 42, revenue: 6125 },
    { name: 'Lavagem Completa', count: 189, percentage: 32, revenue: 8505 },
    { name: 'Lavagem Premium', count: 98, percentage: 17, revenue: 7840 },
    { name: 'Higienização Interna', count: 52, percentage: 9, revenue: 3120 }
  ];

  const dealershipPerformance = [
    { name: 'Honda Premium', services: 124, revenue: 6820, growth: 18.5 },
    { name: 'Toyota Center', services: 98, revenue: 5640, growth: 12.3 },
    { name: 'Ford Premium', services: 87, revenue: 4350, growth: -5.2 },
    { name: 'Chevrolet Plus', services: 76, revenue: 4280, growth: 8.7 },
    { name: 'Hyundai Motors', services: 65, revenue: 3890, growth: 15.2 }
  ];

  const getMetricData = () => {
    switch (selectedMetric) {
      case 'revenue':
        return {
          title: 'Receita',
          value: `R$ ${reportData.revenue.current.toLocaleString()}`,
          growth: reportData.revenue.growth,
          icon: DollarSign,
          color: 'green'
        };
      case 'services':
        return {
          title: 'Serviços Realizados',
          value: reportData.services.current.toString(),
          growth: reportData.services.growth,
          icon: Car,
          color: 'blue'
        };
      case 'avgTime':
        return {
          title: 'Tempo Médio',
          value: `${reportData.avgTime.current}h`,
          growth: reportData.avgTime.growth,
          icon: Clock,
          color: 'purple'
        };
      default:
        return {
          title: 'Veículos Atendidos',
          value: reportData.vehicles.current.toString(),
          growth: reportData.vehicles.growth,
          icon: Car,
          color: 'emerald'
        };
    }
  };

  const metricData = getMetricData();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Relatórios</h1>
          <p className="text-gray-600">Análise detalhada da performance operacional</p>
        </div>
        <div className="flex items-center space-x-4">
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="week">Esta Semana</option>
            <option value="month">Este Mês</option>
            <option value="quarter">Este Trimestre</option>
            <option value="year">Este Ano</option>
          </select>
        </div>
      </div>

      {/* Cards de Métricas Principais */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {Object.entries(reportData).map(([key, data]) => {
          const icons = { revenue: DollarSign, services: Car, avgTime: Clock, vehicles: Car };
          const colors = { revenue: 'green', services: 'blue', avgTime: 'purple', vehicles: 'emerald' };
          const Icon = icons[key as keyof typeof icons];
          
          return (
            <div key={key} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className={`bg-gradient-to-br from-${colors[key as keyof typeof colors]}-500 to-${colors[key as keyof typeof colors]}-600 p-3 rounded-xl`}>
                  <Icon className="h-6 w-6 text-white" />
                </div>
                <div className={`text-sm font-medium ${
                  data.growth > 0 ? 'text-green-600' : data.growth < 0 ? 'text-red-600' : 'text-gray-500'
                }`}>
                  {data.growth > 0 ? '+' : ''}{data.growth.toFixed(1)}%
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">
                  {key === 'revenue' ? 'Receita' : 
                   key === 'services' ? 'Serviços' : 
                   key === 'avgTime' ? 'Tempo Médio' : 'Veículos'}
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {key === 'revenue' ? `R$ ${data.current.toLocaleString()}` :
                   key === 'avgTime' ? `${data.current}h` : 
                   data.current.toString()}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Serviços por Tipo */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Serviços por Tipo</h3>
          <div className="space-y-4">
            {servicesByType.map((service, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-medium text-gray-900">{service.name}</span>
                    <span className="text-sm text-gray-600">{service.count} serviços</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-gradient-to-r from-blue-500 to-blue-600 h-2 rounded-full" 
                      style={{ width: `${service.percentage}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between items-center mt-1">
                    <span className="text-xs text-gray-500">{service.percentage}%</span>
                    <span className="text-xs font-medium text-green-600">R$ {service.revenue.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Performance por Concessionária */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Performance por Concessionária</h3>
          <div className="space-y-4">
            {dealershipPerformance.map((dealership, index) => (
              <div key={index} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="flex-1">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-medium text-gray-900">{dealership.name}</span>
                    <span className={`text-sm font-medium ${
                      dealership.growth > 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {dealership.growth > 0 ? '+' : ''}{dealership.growth.toFixed(1)}%
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs text-gray-600">
                    <span>{dealership.services} serviços</span>
                    <span className="font-medium text-green-600">R$ {dealership.revenue.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Gráfico de Tendência */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Tendência de Performance</h3>
          <div className="flex items-center space-x-2">
            <select
              value={selectedMetric}
              onChange={(e) => setSelectedMetric(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="revenue">Receita</option>
              <option value="services">Serviços</option>
              <option value="avgTime">Tempo Médio</option>
              <option value="vehicles">Veículos</option>
            </select>
          </div>
        </div>
        
        <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
          <div className="text-center">
            <BarChart3 className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <p className="text-gray-600">Gráfico de {metricData.title}</p>
            <p className="text-2xl font-bold text-gray-900 mt-2">{metricData.value}</p>
            <p className={`text-sm font-medium mt-1 ${
              metricData.growth > 0 ? 'text-green-600' : 'text-red-600'
            }`}>
              {metricData.growth > 0 ? '+' : ''}{metricData.growth.toFixed(1)}% vs. período anterior
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;