import React, { useState } from 'react';
import { FileText, Search, Download, Eye, Calendar, DollarSign } from 'lucide-react';
import { UserRole } from '../../App';

interface ServiceOrder {
  id: string;
  orderNumber: string;
  vehiclePlate: string;
  vehicleModel: string;
  serviceName: string;
  dealership: string;
  completedDate: string;
  totalAmount: number;
  status: 'generated' | 'sent' | 'paid';
  pdfUrl?: string;
}

interface ServiceOrdersProps {
  userRole: UserRole;
}

const ServiceOrders: React.FC<ServiceOrdersProps> = ({ userRole }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  const mockServiceOrders: ServiceOrder[] = [
    {
      id: '1',
      orderNumber: 'OS-2024-001',
      vehiclePlate: 'ABC-1234',
      vehicleModel: 'Honda Civic',
      serviceName: 'Lavagem Completa',
      dealership: 'Honda Premium',
      completedDate: '2024-01-15',
      totalAmount: 45.00,
      status: 'generated',
      pdfUrl: '/pdfs/os-2024-001.pdf'
    },
    {
      id: '2',
      orderNumber: 'OS-2024-002',
      vehiclePlate: 'DEF-5678',
      vehicleModel: 'Toyota Corolla',
      serviceName: 'Lavagem Premium',
      dealership: 'Toyota Center',
      completedDate: '2024-01-14',
      totalAmount: 80.00,
      status: 'sent',
      pdfUrl: '/pdfs/os-2024-002.pdf'
    },
    {
      id: '3',
      orderNumber: 'OS-2024-003',
      vehiclePlate: 'GHI-9012',
      vehicleModel: 'Ford Ka',
      serviceName: 'Lavagem Simples',
      dealership: 'Ford Premium',
      completedDate: '2024-01-13',
      totalAmount: 25.00,
      status: 'paid',
      pdfUrl: '/pdfs/os-2024-003.pdf'
    },
    {
      id: '4',
      orderNumber: 'OS-2024-004',
      vehiclePlate: 'JKL-3456',
      vehicleModel: 'Chevrolet Onix',
      serviceName: 'Higienização Interna',
      dealership: 'Chevrolet Plus',
      completedDate: '2024-01-12',
      totalAmount: 60.00,
      status: 'paid',
      pdfUrl: '/pdfs/os-2024-004.pdf'
    }
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'generated':
        return <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">Gerada</span>;
      case 'sent':
        return <span className="px-2 py-1 text-xs font-medium bg-amber-100 text-amber-800 rounded-full">Enviada</span>;
      case 'paid':
        return <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">Paga</span>;
      default:
        return null;
    }
  };

  const handleDownloadPDF = (orderNumber: string) => {
    // Simular download do PDF
    console.log(`Downloading PDF for order: ${orderNumber}`);
    // Em uma implementação real, aqui seria feita a requisição para gerar/baixar o PDF
  };

  const handleViewPDF = (orderNumber: string) => {
    // Simular visualização do PDF
    console.log(`Viewing PDF for order: ${orderNumber}`);
    // Em uma implementação real, aqui seria aberto o PDF em uma nova aba
  };

  const filteredOrders = mockServiceOrders.filter(order => {
    const matchesSearch = order.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.vehiclePlate.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.vehicleModel.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.dealership.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || order.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const totalAmount = filteredOrders.reduce((sum, order) => sum + order.totalAmount, 0);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Ordens de Serviço</h1>
          <p className="text-gray-600">Gerencie e visualize as ordens de serviço geradas</p>
        </div>
        <div className="bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-3 rounded-lg">
          <div className="text-sm opacity-90">Total em Ordens</div>
          <div className="text-xl font-bold">R$ {totalAmount.toFixed(2)}</div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                placeholder="Buscar por número da OS, placa ou concessionária..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div className="flex items-center space-x-2">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">Todos os Status</option>
                <option value="generated">Gerada</option>
                <option value="sent">Enviada</option>
                <option value="paid">Paga</option>
              </select>
            </div>
          </div>
        </div>

        <div className="divide-y divide-gray-200">
          {filteredOrders.map((order) => (
            <div key={order.id} className="p-6 hover:bg-gray-50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="flex-shrink-0">
                    <div className="h-12 w-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg flex items-center justify-center">
                      <FileText className="h-6 w-6 text-white" />
                    </div>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {order.orderNumber}
                      </h3>
                      {getStatusBadge(order.status)}
                    </div>
                    
                    <div className="flex items-center space-x-6 text-sm text-gray-600 mb-2">
                      <div>
                        <span className="font-medium">{order.vehicleModel}</span>
                        <span className="mx-2">•</span>
                        <span className="font-mono">{order.vehiclePlate}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Calendar className="h-4 w-4" />
                        <span>{new Date(order.completedDate).toLocaleDateString('pt-BR')}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-4 text-sm">
                      <span className="text-gray-600">{order.dealership}</span>
                      <span className="text-gray-400">•</span>
                      <span className="text-gray-900 font-medium">{order.serviceName}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    <div className="flex items-center space-x-1 text-green-600">
                      <DollarSign className="h-4 w-4" />
                      <span className="text-lg font-bold">R$ {order.totalAmount.toFixed(2)}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleViewPDF(order.orderNumber)}
                      className="flex items-center space-x-1 px-3 py-2 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
                    >
                      <Eye className="h-4 w-4" />
                      <span className="text-sm font-medium">Visualizar</span>
                    </button>
                    <button
                      onClick={() => handleDownloadPDF(order.orderNumber)}
                      className="flex items-center space-x-1 px-3 py-2 text-gray-600 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <Download className="h-4 w-4" />
                      <span className="text-sm font-medium">Download</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredOrders.length === 0 && (
          <div className="text-center py-12">
            <FileText className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">Nenhuma ordem de serviço encontrada</h3>
            <p className="mt-1 text-sm text-gray-500">Tente ajustar os filtros de busca.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ServiceOrders;