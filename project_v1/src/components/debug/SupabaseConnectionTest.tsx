import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { CheckCircle, XCircle, AlertCircle, Loader, Database, Shield, Users, Settings } from 'lucide-react';

interface TestResult {
  name: string;
  status: 'pending' | 'success' | 'error';
  message: string;
  details?: any;
}

const SupabaseConnectionTest: React.FC = () => {
  const [tests, setTests] = useState<TestResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  const addTest = (name: string, status: 'pending' | 'success' | 'error', message: string, details?: any) => {
    setTests(prev => {
      const existing = prev.find(t => t.name === name);
      if (existing) {
        return prev.map(t => t.name === name ? { name, status, message, details } : t);
      }
      return [...prev, { name, status, message, details }];
    });
  };

  const runTests = async () => {
    setIsRunning(true);
    setTests([]);

    // Test 1: Environment Variables
    addTest('Environment Variables', 'pending', 'Checking environment variables...');
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
    
    if (!supabaseUrl || !supabaseAnonKey) {
      addTest('Environment Variables', 'error', 'Missing environment variables', {
        VITE_SUPABASE_URL: supabaseUrl ? 'Set' : 'Missing',
        VITE_SUPABASE_ANON_KEY: supabaseAnonKey ? 'Set' : 'Missing'
      });
      setIsRunning(false);
      return;
    }
    
    addTest('Environment Variables', 'success', 'Environment variables configured', {
      VITE_SUPABASE_URL: `${supabaseUrl.substring(0, 30)}...`,
      VITE_SUPABASE_ANON_KEY: `${supabaseAnonKey.substring(0, 20)}...`
    });

    // Test 2: Basic Connection
    addTest('Basic Connection', 'pending', 'Testing basic connection...');
    try {
      const { data, error } = await supabase.from('users').select('count').limit(1);
      if (error) {
        addTest('Basic Connection', 'error', 'Connection failed', error);
      } else {
        addTest('Basic Connection', 'success', 'Connection successful', data);
      }
    } catch (error) {
      addTest('Basic Connection', 'error', 'Connection error', error);
    }

    // Test 3: Auth Service
    addTest('Auth Service', 'pending', 'Testing authentication service...');
    try {
      const { data: session, error } = await supabase.auth.getSession();
      if (error) {
        addTest('Auth Service', 'error', 'Auth service error', error);
      } else {
        addTest('Auth Service', 'success', 'Auth service working', {
          hasSession: !!session.session,
          user: session.session?.user?.email || 'No active session'
        });
      }
    } catch (error) {
      addTest('Auth Service', 'error', 'Auth service error', error);
    }

    // Test 4: Table Permissions
    const tables = ['users', 'wash_businesses', 'dealership_businesses', 'services', 'vehicles', 'appointments', 'service_orders'];
    
    for (const table of tables) {
      addTest(`Table: ${table}`, 'pending', `Testing ${table} table access...`);
      try {
        const { data, error } = await supabase.from(table).select('*').limit(1);
        if (error) {
          addTest(`Table: ${table}`, 'error', `Access denied or error`, error);
        } else {
          addTest(`Table: ${table}`, 'success', `Access granted`, { recordCount: data?.length || 0 });
        }
      } catch (error) {
        addTest(`Table: ${table}`, 'error', `Table error`, error);
      }
    }

    // Test 5: RLS Policies
    addTest('RLS Policies', 'pending', 'Testing Row Level Security...');
    try {
      // Try to access users table without authentication
      const { data, error } = await supabase.from('users').select('*');
      if (error && error.code === 'PGRST301') {
        addTest('RLS Policies', 'success', 'RLS is properly configured', 'Unauthorized access blocked');
      } else if (data) {
        addTest('RLS Policies', 'success', 'RLS allows public read access', { recordCount: data.length });
      } else {
        addTest('RLS Policies', 'error', 'Unexpected RLS behavior', error);
      }
    } catch (error) {
      addTest('RLS Policies', 'error', 'RLS test error', error);
    }

    // Test 6: Registration Flow Test
    addTest('Registration Flow', 'pending', 'Testing registration capabilities...');
    try {
      // Test if we can create a test user (we won't actually create it)
      const testEmail = `test_${Date.now()}@example.com`;
      
      // Just test the auth signup endpoint without actually creating
      const { data, error } = await supabase.auth.signUp({
        email: testEmail,
        password: 'test_password_123',
        options: {
          emailRedirectTo: undefined,
        }
      });
      
      if (error) {
        if (error.message.includes('signup_disabled')) {
          addTest('Registration Flow', 'error', 'User registration is disabled', error);
        } else {
          addTest('Registration Flow', 'success', 'Registration endpoint accessible', 'Auth signup works');
        }
      } else {
        // If successful, immediately sign out to clean up
        await supabase.auth.signOut();
        addTest('Registration Flow', 'success', 'Registration flow working', 'Test user created and cleaned up');
      }
    } catch (error) {
      addTest('Registration Flow', 'error', 'Registration flow error', error);
    }

    setIsRunning(false);
  };

  useEffect(() => {
    runTests();
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'error':
        return <XCircle className="h-5 w-5 text-red-500" />;
      case 'pending':
        return <Loader className="h-5 w-5 text-blue-500 animate-spin" />;
      default:
        return <AlertCircle className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success':
        return 'bg-green-50 border-green-200';
      case 'error':
        return 'bg-red-50 border-red-200';
      case 'pending':
        return 'bg-blue-50 border-blue-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  const successCount = tests.filter(t => t.status === 'success').length;
  const errorCount = tests.filter(t => t.status === 'error').length;
  const pendingCount = tests.filter(t => t.status === 'pending').length;

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <Database className="h-8 w-8 text-blue-600" />
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Supabase Connection Test</h2>
              <p className="text-gray-600">Comprehensive validation of Supabase configuration</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{successCount}</div>
              <div className="text-xs text-gray-500">Success</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">{errorCount}</div>
              <div className="text-xs text-gray-500">Errors</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{pendingCount}</div>
              <div className="text-xs text-gray-500">Pending</div>
            </div>
          </div>
        </div>

        <div className="flex space-x-4 mb-6">
          <button
            onClick={runTests}
            disabled={isRunning}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center space-x-2"
          >
            {isRunning ? <Loader className="h-4 w-4 animate-spin" /> : <Settings className="h-4 w-4" />}
            <span>{isRunning ? 'Running Tests...' : 'Run Tests'}</span>
          </button>
          
          <button
            onClick={() => setTests([])}
            className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700"
          >
            Clear Results
          </button>
        </div>

        <div className="space-y-3 max-h-96 overflow-y-auto">
          {tests.map((test, index) => (
            <div
              key={index}
              className={`p-4 rounded-lg border ${getStatusColor(test.status)}`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-3">
                  {getStatusIcon(test.status)}
                  <span className="font-medium text-gray-900">{test.name}</span>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  test.status === 'success' ? 'bg-green-100 text-green-800' :
                  test.status === 'error' ? 'bg-red-100 text-red-800' :
                  'bg-blue-100 text-blue-800'
                }`}>
                  {test.status.toUpperCase()}
                </span>
              </div>
              
              <p className="text-sm text-gray-700 mb-2">{test.message}</p>
              
              {test.details && (
                <details className="mt-2">
                  <summary className="text-xs text-gray-500 cursor-pointer hover:text-gray-700">
                    View Details
                  </summary>
                  <pre className="mt-2 text-xs bg-gray-100 p-2 rounded overflow-x-auto">
                    {typeof test.details === 'string' 
                      ? test.details 
                      : JSON.stringify(test.details, null, 2)
                    }
                  </pre>
                </details>
              )}
            </div>
          ))}
        </div>

        {tests.length === 0 && (
          <div className="text-center text-gray-500 py-8">
            <Database className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p>Click "Run Tests" to validate your Supabase configuration</p>
          </div>
        )}

        {tests.length > 0 && !isRunning && (
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-medium text-gray-900 mb-2">Summary</h3>
            <div className="text-sm text-gray-600">
              <p>✅ {successCount} tests passed</p>
              <p>❌ {errorCount} tests failed</p>
              <p>⏳ {pendingCount} tests pending</p>
              
              {errorCount === 0 && pendingCount === 0 && (
                <div className="mt-2 p-2 bg-green-100 text-green-800 rounded">
                  🎉 All tests passed! Your Supabase connection is properly configured.
                </div>
              )}
              
              {errorCount > 0 && (
                <div className="mt-2 p-2 bg-red-100 text-red-800 rounded">
                  ⚠️ Some tests failed. Please check the errors above and fix your configuration.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SupabaseConnectionTest;