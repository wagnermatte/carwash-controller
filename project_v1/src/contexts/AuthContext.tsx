import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { UserRole, AuthState, LoginCredentials, RegisterData, User as AuthUser, WashBusiness, DealershipBusiness } from '../types/auth';

interface AuthContextType extends AuthState {
  login: (credentials: LoginCredentials) => Promise<{ success: boolean; error?: string }>;
  register: (data: RegisterData) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ success: boolean; error?: string }>;
  loginAttempts: number;
  isBlocked: boolean;
  blockTimeRemaining: number;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

// Configurações de segurança
const MAX_LOGIN_ATTEMPTS = 5;
const BLOCK_DURATION = 15 * 60 * 1000; // 15 minutos em milliseconds
const SESSION_TIMEOUT = 8 * 60 * 60 * 1000; // 8 horas em milliseconds

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: true,
  });

  const [loginAttempts, setLoginAttempts] = useState(0);
  const [isBlocked, setIsBlocked] = useState(false);
  const [blockTimeRemaining, setBlockTimeRemaining] = useState(0);
  const [sessionTimer, setSessionTimer] = useState<NodeJS.Timeout | null>(null);

  // Verificar bloqueio de login
  useEffect(() => {
    const checkLoginBlock = () => {
      const blockData = localStorage.getItem('loginBlock');
      if (blockData) {
        const { timestamp, attempts } = JSON.parse(blockData);
        const timeElapsed = Date.now() - timestamp;
        
        if (timeElapsed < BLOCK_DURATION && attempts >= MAX_LOGIN_ATTEMPTS) {
          setIsBlocked(true);
          setLoginAttempts(attempts);
          setBlockTimeRemaining(BLOCK_DURATION - timeElapsed);
          
          // Timer para atualizar tempo restante
          const interval = setInterval(() => {
            const newTimeRemaining = BLOCK_DURATION - (Date.now() - timestamp);
            if (newTimeRemaining <= 0) {
              setIsBlocked(false);
              setLoginAttempts(0);
              setBlockTimeRemaining(0);
              localStorage.removeItem('loginBlock');
              clearInterval(interval);
            } else {
              setBlockTimeRemaining(newTimeRemaining);
            }
          }, 1000);
          
          return () => clearInterval(interval);
        } else {
          // Bloqueio expirou
          localStorage.removeItem('loginBlock');
          setIsBlocked(false);
          setLoginAttempts(0);
        }
      }
    };

    checkLoginBlock();
  }, []);

  // Gerenciar timeout de sessão
  const resetSessionTimer = () => {
    if (sessionTimer) {
      clearTimeout(sessionTimer);
    }
    
    const timer = setTimeout(() => {
      logout();
      alert('Sua sessão expirou por inatividade. Faça login novamente.');
    }, SESSION_TIMEOUT);
    
    setSessionTimer(timer);
  };

  // Detectar atividade do usuário para resetar timer
  useEffect(() => {
    if (authState.isAuthenticated) {
      const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
      
      const resetTimer = () => resetSessionTimer();
      
      events.forEach(event => {
        document.addEventListener(event, resetTimer, true);
      });
      
      resetSessionTimer();
      
      return () => {
        events.forEach(event => {
          document.removeEventListener(event, resetTimer, true);
        });
        if (sessionTimer) {
          clearTimeout(sessionTimer);
        }
      };
    }
  }, [authState.isAuthenticated]);

  useEffect(() => {
    // Verificar sessão atual
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        loadUserProfile(session.user);
      } else {
        setAuthState({
          user: null,
          isAuthenticated: false,
          isLoading: false,
        });
      }
    });

    // Escutar mudanças na autenticação
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session) {
        await loadUserProfile(session.user);
      } else {
        setAuthState({
          user: null,
          isAuthenticated: false,
          isLoading: false,
        });
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadUserProfile = async (user: User) => {
    try {
      const { data: profile, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .single();

      if (error) {
        console.error('Error loading user profile:', error);
        setAuthState({
          user: null,
          isAuthenticated: false,
          isLoading: false,
        });
        return;
      }

      let businessInfo = null;

      // Carregar informações do negócio baseado no tipo de usuário
      if (profile.role === 'wash_owner') {
        const { data: washBusiness } = await supabase
          .from('wash_businesses')
          .select('*')
          .eq('owner_id', user.id)
          .single();

        if (washBusiness) {
          businessInfo = {
            id: washBusiness.id,
            businessName: washBusiness.business_name,
            cnpj: washBusiness.cnpj,
            address: washBusiness.address,
            phone: washBusiness.phone,
            email: washBusiness.email,
            isActive: washBusiness.is_active,
            openingTime: washBusiness.opening_time,
            closingTime: washBusiness.closing_time,
            workingDays: washBusiness.working_days,
            maxSimultaneousServices: washBusiness.max_simultaneous_services,
            serviceBayCount: washBusiness.service_bay_count,
            acceptsAppointments: washBusiness.accepts_appointments,
            autoConfirmAppointments: washBusiness.auto_confirm_appointments,
            bufferTimeMinutes: washBusiness.buffer_time_minutes,
            bankAccount: washBusiness.bank_account,
            pixKey: washBusiness.pix_key,
          } as WashBusiness;
        }
      } else if (profile.role === 'dealership_owner') {
        const { data: dealershipBusiness } = await supabase
          .from('dealership_businesses')
          .select('*')
          .eq('owner_id', user.id)
          .single();

        if (dealershipBusiness) {
          businessInfo = {
            id: dealershipBusiness.id,
            businessName: dealershipBusiness.business_name,
            cnpj: dealershipBusiness.cnpj,
            address: dealershipBusiness.address,
            phone: dealershipBusiness.phone,
            email: dealershipBusiness.email,
            isActive: dealershipBusiness.is_active,
            brand: dealershipBusiness.brand,
            authorizedDealerCode: dealershipBusiness.authorized_dealer_code,
            preferredWashBusinessId: dealershipBusiness.preferred_wash_business_id,
            monthlyServiceLimit: dealershipBusiness.monthly_service_limit,
            creditLimit: dealershipBusiness.credit_limit,
          } as DealershipBusiness;
        }
      }

      const authUser: AuthUser = {
        id: profile.id,
        name: profile.name,
        email: profile.email,
        role: profile.role,
        business: businessInfo,
      };

      setAuthState({
        user: authUser,
        isAuthenticated: true,
        isLoading: false,
      });

      // Atualizar último login
      await supabase
        .from('users')
        .update({ last_login: new Date().toISOString() })
        .eq('id', user.id);

      // Limpar tentativas de login em caso de sucesso
      localStorage.removeItem('loginBlock');
      setLoginAttempts(0);
      setIsBlocked(false);

    } catch (error) {
      console.error('Error in loadUserProfile:', error);
      setAuthState({
        user: null,
        isAuthenticated: false,
        isLoading: false,
      });
    }
  };

  const validateInput = (input: string): boolean => {
    // Verificar caracteres perigosos para SQL injection
    const dangerousPatterns = [
      /(')|(\\')|(;)|(\\;)|(--)|(\s*or\s+[\w"']+\s*=\s*[\w"']+)/i,
      /(union\s+select)/i,
      /(drop\s+table)/i,
      /(insert\s+into)/i,
      /(delete\s+from)/i,
      /(update\s+set)/i,
      /(<script|javascript:|vbscript:|onload=|onerror=)/i
    ];
    
    return !dangerousPatterns.some(pattern => pattern.test(input));
  };

  const login = async (credentials: LoginCredentials): Promise<{ success: boolean; error?: string }> => {
    try {
      setAuthState(prev => ({ ...prev, isLoading: true }));

      // Check if Supabase is properly configured
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
      
      if (!supabaseUrl || !supabaseAnonKey || 
          supabaseUrl.includes('your-project-ref') || 
          supabaseUrl.includes('placeholder') ||
          supabaseAnonKey.includes('your-anon-key') ||
          supabaseAnonKey.includes('placeholder')) {
        setAuthState(prev => ({ ...prev, isLoading: false }));
        return {
          success: false,
          error: 'Sistema não configurado. Por favor, configure as credenciais do Supabase no arquivo .env para fazer login.'
        };
      }

      // Verificar se está bloqueado
      if (isBlocked) {
        const minutes = Math.ceil(blockTimeRemaining / 60000);
        return {
          success: false,
          error: `Muitas tentativas de login. Tente novamente em ${minutes} minutos.`
        };
      }

      // Validação de entrada
      if (!credentials.email || !credentials.password) {
        return {
          success: false,
          error: 'Por favor, preencha todos os campos.'
        };
      }

      // Validação de formato de email
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(credentials.email)) {
        return {
          success: false,
          error: 'Por favor, insira um e-mail válido.'
        };
      }

      // Validação contra SQL injection
      if (!validateInput(credentials.email) || !validateInput(credentials.password)) {
        return {
          success: false,
          error: 'Caracteres inválidos detectados.'
        };
      }

      // Validação de tamanho
      if (credentials.email.length > 255 || credentials.password.length > 128) {
        return {
          success: false,
          error: 'Dados de entrada muito longos.'
        };
      }

      const startTime = performance.now();

      let data, error;
      try {
        const result = await supabase.auth.signInWithPassword({
          email: credentials.email.trim().toLowerCase(),
          password: credentials.password,
        });
        data = result.data;
        error = result.error;
      } catch (fetchError) {
        console.error('Network error during login:', fetchError);
        setAuthState(prev => ({ ...prev, isLoading: false }));
        return {
          success: false,
          error: 'Erro de conexão com o servidor. Verifique sua conexão com a internet e tente novamente.'
        };
      }

      const endTime = performance.now();
      console.log(`Login request took ${endTime - startTime} milliseconds`);

      if (error) {
        console.error('Login error:', error);
        
        // Incrementar tentativas de login
        const newAttempts = loginAttempts + 1;
        setLoginAttempts(newAttempts);
        
        if (newAttempts >= MAX_LOGIN_ATTEMPTS) {
          setIsBlocked(true);
          setBlockTimeRemaining(BLOCK_DURATION);
          localStorage.setItem('loginBlock', JSON.stringify({
            timestamp: Date.now(),
            attempts: newAttempts
          }));
          
          return {
            success: false,
            error: 'Muitas tentativas de login. Conta bloqueada por 15 minutos.'
          };
        }
        
        // Salvar tentativas no localStorage
        localStorage.setItem('loginBlock', JSON.stringify({
          timestamp: Date.now(),
          attempts: newAttempts
        }));

        // Mapear erros específicos do Supabase
        let errorMessage = 'Erro ao fazer login. Tente novamente.';
        if (error.message.includes('Invalid login credentials')) {
          errorMessage = 'E-mail ou senha incorretos.';
        } else if (error.message.includes('Email not confirmed')) {
          errorMessage = 'Por favor, confirme seu e-mail antes de fazer login.';
        } else if (error.message.includes('Too many requests')) {
          errorMessage = 'Muitas tentativas. Aguarde alguns minutos.';
        }

        setAuthState(prev => ({ ...prev, isLoading: false }));
        return {
          success: false,
          error: errorMessage
        };
      }

      if (data.user) {
        await loadUserProfile(data.user);
        return { success: true };
      }

      setAuthState(prev => ({ ...prev, isLoading: false }));
      return {
        success: false,
        error: 'Erro inesperado durante o login.'
      };

    } catch (error) {
      console.error('Login error:', error);
      setAuthState(prev => ({ ...prev, isLoading: false }));
      return {
        success: false,
        error: 'Erro de conexão. Verifique sua internet.'
      };
    }
  };

  const register = async (data: RegisterData): Promise<{ success: boolean; error?: string }> => {
    try {
      setAuthState(prev => ({ ...prev, isLoading: true }));
      
      // Check if Supabase is properly configured
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
      
      if (!supabaseUrl || !supabaseAnonKey || 
          supabaseUrl.includes('your-project-ref') || 
          supabaseUrl.includes('placeholder') ||
          supabaseAnonKey.includes('your-anon-key') ||
          supabaseAnonKey.includes('placeholder')) {
        console.log('Supabase not configured, cannot register');
        setAuthState(prev => ({ ...prev, isLoading: false }));
        return {
          success: false,
          error: 'Sistema não configurado. Por favor, configure as credenciais do Supabase no arquivo .env para habilitar o registro de usuários.'
        };
      }
      
      console.log('Register function called with data:', {
        role: data.role,
        email: data.email,
        businessName: data.businessName,
        cnpj: data.cnpj
      });

      // Validações de entrada
      if (!data.name || !data.email || !data.password || !data.confirmPassword) {
        console.log('Missing required fields');
        return {
          success: false,
          error: 'Por favor, preencha todos os campos obrigatórios.'
        };
      }

      if (data.password !== data.confirmPassword) {
        console.log('Passwords do not match');
        return {
          success: false,
          error: 'As senhas não coincidem.'
        };
      }

      if (data.password.length < 8) {
        console.log('Password too short');
        return {
          success: false,
          error: 'A senha deve ter pelo menos 8 caracteres.'
        };
      }

      // Validação de força da senha
      const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?])/;
      if (!passwordRegex.test(data.password)) {
        console.log('Password does not meet strength requirements');
        return {
          success: false,
          error: 'A senha deve conter pelo menos: 1 letra minúscula, 1 maiúscula, 1 número e 1 caractere especial (!@#$%^&*()_+-=[]{}|;:,.<>?).'
        };
      }

      // Validação de email
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(data.email)) {
        console.log('Invalid email format');
        return {
          success: false,
          error: 'Por favor, insira um e-mail válido.'
        };
      }

      // Validação contra SQL injection
      if (!validateInput(data.email) || !validateInput(data.name)) {
        console.log('Dangerous characters detected');
        return {
          success: false,
          error: 'Caracteres inválidos detectados.'
        };
      }

      if (!data.businessName || !data.cnpj || !data.address) {
        console.log('Missing business data');
        return {
          success: false,
          error: 'Por favor, preencha todos os dados do negócio.'
        };
      }

      // Validação específica por tipo
      if (data.role === 'dealership_owner' && !data.brand) {
        console.log('Missing brand for dealership');
        return {
          success: false,
          error: 'Por favor, informe a marca da concessionária.'
        };
      }

      if (data.role === 'wash_owner' && (!data.openingTime || !data.closingTime)) {
        console.log('Missing working hours for wash owner');
        return {
          success: false,
          error: 'Por favor, informe o horário de funcionamento.'
        };
      }

      // Validação básica de CNPJ
      const cnpjNumbers = data.cnpj.replace(/[^0-9]/g, '');
      if (cnpjNumbers.length !== 14) {
        console.log('Invalid CNPJ length:', cnpjNumbers.length);
        return {
          success: false,
          error: 'CNPJ deve ter 14 dígitos.'
        };
      }

      console.log('All validations passed, creating auth user...');

      // Criar conta no Supabase Auth
      let authData, authError;
      try {
        const result = await supabase.auth.signUp({
          email: data.email.trim().toLowerCase(),
          password: data.password,
          options: {
            emailRedirectTo: undefined, // Disable email confirmation
          }
        });
        authData = result.data;
        authError = result.error;
      } catch (fetchError) {
        console.error('Network error during auth signup:', fetchError);
        setAuthState(prev => ({ ...prev, isLoading: false }));
        return {
          success: false,
          error: 'Erro de conexão com o servidor. Verifique sua conexão com a internet e tente novamente.'
        };
      }

      console.log('Auth signup result:', { authData: !!authData.user, error: authError });
      if (authError) {
        console.error('Registration error:', authError);
        let errorMessage = 'Erro ao criar conta. Tente novamente.';
        
        if (authError.message.includes('User already registered')) {
          errorMessage = 'Este e-mail já está cadastrado.';
        } else if (authError.message.includes('Password should be at least')) {
          errorMessage = 'A senha deve ter pelo menos 6 caracteres.';
        } else if (authError.message.includes('Invalid email')) {
          errorMessage = 'E-mail inválido.';
        } else if (authError.message.includes('signup_disabled')) {
          errorMessage = 'Cadastro temporariamente desabilitado. Tente novamente mais tarde.';
        }
        
        setAuthState(prev => ({ ...prev, isLoading: false }));
        return {
          success: false,
          error: errorMessage
        };
      }

      if (!authData.user) {
        console.error('No user returned from auth signup');
        setAuthState(prev => ({ ...prev, isLoading: false }));
        return {
          success: false,
          error: 'Erro inesperado durante o registro.'
        };
      }

      console.log('Auth user created successfully, creating profile...');

      // Aguardar um pouco para garantir que o usuário foi criado no auth
      await new Promise(resolve => setTimeout(resolve, 1000));

      try {
        console.log('Inserting user profile...');
        // Criar perfil do usuário
        const { error: userInsertError } = await supabase
          .from('users')
          .insert({
            id: authData.user.id,
            name: data.name.trim(),
            email: data.email.trim().toLowerCase(),
            role: data.role,
          });

        console.log('User profile insert result:', { error: userInsertError });
        if (userInsertError) {
          console.error('Error creating user profile:', userInsertError);
          
          // Tentar fazer logout para limpar a sessão
          await supabase.auth.signOut();
          
          setAuthState(prev => ({ ...prev, isLoading: false }));
          return {
            success: false,
            error: `Erro ao criar perfil do usuário: ${userInsertError.message}`
          };
        }

        console.log('Creating business record for role:', data.role);

        // Criar registro do negócio baseado no tipo
        if (data.role === 'wash_owner') {
          console.log('Creating wash business...');
          const { error: businessError } = await supabase
            .from('wash_businesses')
            .insert({
              owner_id: authData.user.id,
              business_name: data.businessName.trim(),
              cnpj: cnpjNumbers,
              address: data.address.trim(),
              phone: data.phone?.trim(),
              email: data.businessEmail?.trim(),
              opening_time: data.openingTime,
              closing_time: data.closingTime,
              service_bay_count: data.serviceBayCount || 2,
            });

          console.log('Wash business insert result:', { error: businessError });
          if (businessError) {
            console.error('Error creating wash business:', businessError);
            // Limpar dados criados
            await supabase.from('users').delete().eq('id', authData.user.id);
            await supabase.auth.signOut();
            setAuthState(prev => ({ ...prev, isLoading: false }));
            return {
              success: false,
              error: `Erro ao criar dados do lava rápido: ${businessError.message}`
            };
          }
        } else if (data.role === 'dealership_owner') {
          console.log('Creating dealership business...');
          const { error: businessError } = await supabase
            .from('dealership_businesses')
            .insert({
              owner_id: authData.user.id,
              business_name: data.businessName.trim(),
              cnpj: cnpjNumbers,
              address: data.address.trim(),
              phone: data.phone?.trim(),
              email: data.businessEmail?.trim(),
              brand: data.brand,
              authorized_dealer_code: data.authorizedDealerCode?.trim(),
            });

          console.log('Dealership business insert result:', { error: businessError });
          if (businessError) {
            console.error('Error creating dealership business:', businessError);
            // Limpar dados criados
            await supabase.from('users').delete().eq('id', authData.user.id);
            await supabase.auth.signOut();
            setAuthState(prev => ({ ...prev, isLoading: false }));
            return {
              success: false,
              error: `Erro ao criar dados da concessionária: ${businessError.message}`
            };
          }
        }

        console.log('Registration completed successfully');
        setAuthState(prev => ({ ...prev, isLoading: false }));
        return { success: true };

      } catch (profileError) {
        console.error('Error in profile creation:', profileError);
        
        // Fazer logout para limpar a sessão
        await supabase.auth.signOut();
        
        setAuthState(prev => ({ ...prev, isLoading: false }));
        return {
          success: false,
          error: `Erro ao finalizar criação da conta: ${profileError instanceof Error ? profileError.message : 'Erro desconhecido'}`
        };
      }

    } catch (error) {
      console.error('Registration error:', error);
      setAuthState(prev => ({ ...prev, isLoading: false }));
      return {
        success: false,
        error: `Erro de conexão: ${error instanceof Error ? error.message : 'Verifique sua internet'}`
      };
    }
  };

  const resetPassword = async (email: string): Promise<{ success: boolean; error?: string }> => {
    try {
      if (!email) {
        return {
          success: false,
          error: 'Por favor, informe seu e-mail.'
        };
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return {
          success: false,
          error: 'Por favor, insira um e-mail válido.'
        };
      }

      const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) {
        console.error('Password reset error:', error);
        return {
          success: false,
          error: 'Erro ao enviar e-mail de recuperação.'
        };
      }

      return { success: true };
    } catch (error) {
      console.error('Password reset error:', error);
      return {
        success: false,
        error: 'Erro de conexão. Verifique sua internet.'
      };
    }
  };

  const logout = async (): Promise<void> => {
    await supabase.auth.signOut();
    if (sessionTimer) {
      clearTimeout(sessionTimer);
      setSessionTimer(null);
    }
    setAuthState({
      user: null,
      isAuthenticated: false,
      isLoading: false,
    });
  };

  const value: AuthContextType = {
    ...authState,
    login,
    register,
    logout,
    resetPassword,
    loginAttempts,
    isBlocked,
    blockTimeRemaining,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};