import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { AlertCircle, CheckCircle, Info } from 'lucide-react';

const RegistrationDebug: React.FC = () => {
  const [debugInfo, setDebugInfo] = useState<any[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  const addDebugInfo = (step: string, status: 'info' | 'success' | 'error', data: any) => {
    setDebugInfo(prev => [...prev, {
      timestamp: new Date().toISOString(),
      step,
      status,
      data
    }]);
  };

  const testDatabaseConnection = async () => {
    setIsRunning(true);
    setDebugInfo([]);

    try {
      addDebugInfo('Database Connection', 'info', 'Testing connection...');
      
      // Test basic connection
      const { data, error } = await supabase.from('users').select('count').limit(1);
      if (error) {
        addDebugInfo('Database Connection', 'error', error);
        return;
      }
      addDebugInfo('Database Connection', 'success', 'Connected successfully');

      // Test auth
      addDebugInfo('Auth Service', 'info', 'Testing auth service...');
      const { data: session } = await supabase.auth.getSession();
      addDebugInfo('Auth Service', 'success', { hasSession: !!session.session });

      // Test table access
      addDebugInfo('Table Access', 'info', 'Testing table permissions...');
      
      const tables = ['users', 'wash_businesses', 'dealership_businesses'];
      for (const table of tables) {
        try {
          const { error: tableError } = await supabase.from(table).select('*').limit(1);
          if (tableError) {
            addDebugInfo(`Table: ${table}`, 'error', tableError);
          } else {
            addDebugInfo(`Table: ${table}`, 'success', 'Access granted');
          }
        } catch (err) {
          addDebugInfo(`Table: ${table}`, 'error', err);
        }
      }

    } catch (error) {
      addDebugInfo('General Error', 'error', error);
    } finally {
      setIsRunning(false);
    }
  };

  const testRegistrationFlow = async () => {
    setIsRunning(true);
    setDebugInfo([]);

    const testData = {
      email: `test_${Date.now()}@example.com`,
      password: 'TestPass123!',
      name: 'Test User',
      role: 'dealership_owner' as const,
      businessName: 'Test Business',
      cnpj: '12345678901234',
      address: 'Test Address',
      brand: 'Honda'
    };

    try {
      addDebugInfo('Registration Flow', 'info', 'Starting test registration...');

      // Step 1: Create auth user
      addDebugInfo('Auth Signup', 'info', 'Creating auth user...');
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: testData.email,
        password: testData.password,
      });

      if (authError) {
        addDebugInfo('Auth Signup', 'error', authError);
        return;
      }

      if (!authData.user) {
        addDebugInfo('Auth Signup', 'error', 'No user returned');
        return;
      }

      addDebugInfo('Auth Signup', 'success', { userId: authData.user.id });

      // Step 2: Create user profile
      addDebugInfo('User Profile', 'info', 'Creating user profile...');
      const { error: userError } = await supabase
        .from('users')
        .insert({
          id: authData.user.id,
          name: testData.name,
          email: testData.email,
          role: testData.role,
        });

      if (userError) {
        addDebugInfo('User Profile', 'error', userError);
        // Cleanup
        await supabase.auth.signOut();
        return;
      }

      addDebugInfo('User Profile', 'success', 'Profile created');

      // Step 3: Create business
      addDebugInfo('Business Creation', 'info', 'Creating business record...');
      const { error: businessError } = await supabase
        .from('dealership_businesses')
        .insert({
          owner_id: authData.user.id,
          business_name: testData.businessName,
          cnpj: testData.cnpj,
          address: testData.address,
          brand: testData.brand,
        });

      if (businessError) {
        addDebugInfo('Business Creation', 'error', businessError);
        // Cleanup
        await supabase.from('users').delete().eq('id', authData.user.id);
        await supabase.auth.signOut();
        return;
      }

      addDebugInfo('Business Creation', 'success', 'Business created');
      addDebugInfo('Registration Flow', 'success', 'Test registration completed successfully');

      // Cleanup test data
      addDebugInfo('Cleanup', 'info', 'Cleaning up test data...');
      await supabase.from('dealership_businesses').delete().eq('owner_id', authData.user.id);
      await supabase.from('users').delete().eq('id', authData.user.id);
      await supabase.auth.signOut();
      addDebugInfo('Cleanup', 'success', 'Test data cleaned up');

    } catch (error) {
      addDebugInfo('Registration Flow', 'error', error);
    } finally {
      setIsRunning(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'error':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Info className="h-4 w-4 text-blue-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success':
        return 'bg-green-50 border-green-200';
      case 'error':
        return 'bg-red-50 border-red-200';
      default:
        return 'bg-blue-50 border-blue-200';
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Debug de Registro</h2>
        
        <div className="flex space-x-4 mb-6">
          <button
            onClick={testDatabaseConnection}
            disabled={isRunning}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {isRunning ? 'Testando...' : 'Testar Conexão'}
          </button>
          
          <button
            onClick={testRegistrationFlow}
            disabled={isRunning}
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50"
          >
            {isRunning ? 'Testando...' : 'Testar Registro'}
          </button>
          
          <button
            onClick={() => setDebugInfo([])}
            className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700"
          >
            Limpar
          </button>
        </div>

        <div className="space-y-3 max-h-96 overflow-y-auto">
          {debugInfo.map((info, index) => (
            <div
              key={index}
              className={`p-3 rounded-lg border ${getStatusColor(info.status)}`}
            >
              <div className="flex items-center space-x-2 mb-2">
                {getStatusIcon(info.status)}
                <span className="font-medium text-sm">{info.step}</span>
                <span className="text-xs text-gray-500">
                  {new Date(info.timestamp).toLocaleTimeString()}
                </span>
              </div>
              <pre className="text-xs text-gray-700 whitespace-pre-wrap">
                {typeof info.data === 'string' ? info.data : JSON.stringify(info.data, null, 2)}
              </pre>
            </div>
          ))}
        </div>

        {debugInfo.length === 0 && (
          <div className="text-center text-gray-500 py-8">
            Clique em um dos botões acima para executar testes de diagnóstico
          </div>
        )}
      </div>
    </div>
  );
};

export default RegistrationDebug;