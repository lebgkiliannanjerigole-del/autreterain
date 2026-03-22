import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { trackUserAction } from './utils/webhook';
import { adminAPI } from './services/backendApi';

export interface AdminPermissions {
  editSiteContent: boolean;
  manageUsers: boolean;
  manageTransactions: boolean;
  manageAdmins: boolean;
  viewAnalytics: boolean;
  manageSettings: boolean;
}

export interface User {
  id: string;
  username: string;
  email: string;
  password?: string;
  role: 'admin' | 'user';
  createdAt: string;
  referrer?: string;
  balance: number;
  permissions?: AdminPermissions;
}

export interface LoginHistory {
  id: string;
  userId: string;
  username: string;
  timestamp: string;
  ip: string;
}

const SUPER_ADMIN_ID = 'admin-1';
const SUPER_ADMIN_USERNAME = 'yasarpack';

const getSuperAdminPermissions = (): AdminPermissions => ({
  editSiteContent: true,
  manageUsers: true,
  manageTransactions: true,
  manageAdmins: true,
  viewAnalytics: true,
  manageSettings: true,
});

const getDefaultAdminPermissions = (): AdminPermissions => ({
  editSiteContent: false,
  manageUsers: false,
  manageTransactions: true,
  manageAdmins: false,
  viewAnalytics: true,
  manageSettings: false,
});

const normalizeAdminPermissions = (
  userId: string,
  permissions?: Partial<AdminPermissions>,
  fallback?: Partial<AdminPermissions>
): AdminPermissions => {
  if (userId === SUPER_ADMIN_ID) {
    return getSuperAdminPermissions();
  }

  const source = {
    editSiteContent: false,
    manageUsers: false,
    manageTransactions: false,
    manageAdmins: false,
    viewAnalytics: false,
    manageSettings: false,
    ...fallback,
    ...permissions,
  };

  return {
    editSiteContent: Boolean(source.editSiteContent),
    manageUsers: Boolean(source.manageUsers),
    manageTransactions: Boolean(source.manageTransactions),
    manageAdmins: Boolean(source.manageAdmins),
    viewAnalytics: Boolean(source.viewAnalytics),
    manageSettings: false,
  };
};

const createLoginEntry = (userId: string, username: string): LoginHistory => ({
  id: Math.random().toString(36).substring(7),
  userId,
  username,
  timestamp: new Date().toISOString(),
  ip: 'local'
});

interface AuthState {
  user: User | null;
  users: User[];
  loginHistory: LoginHistory[];
  login: (username: string, password?: string) => boolean;
  loginAsync: (username: string, password: string) => Promise<boolean>;
  register: (username: string, email: string, password?: string) => boolean;
  logout: () => void;
  addAdmin: (username: string, password: string, permissions: AdminPermissions) => boolean;
  createAdminAsync: (contextAdminId: string, username: string, password: string, permissions?: AdminPermissions) => Promise<boolean>;
  updateAdminPermissions: (userId: string, permissions: AdminPermissions) => void;
  deleteUser: (userId: string) => void;
  updateUser: (userId: string, updates: Partial<User>) => void;
  addLoginHistory: (entry: LoginHistory) => void;
  updateLoginIP: (loginId: string, ip: string) => void;
  clearLoginHistory: () => void;
  resetAuthData: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      users: [
        {
          id: SUPER_ADMIN_ID,
          username: SUPER_ADMIN_USERNAME,
          email: 'admin@yasarpack.store',
          password: 'kiuap2026',
          role: 'admin',
          createdAt: new Date().toISOString(),
          balance: 0,
          permissions: getSuperAdminPermissions()
        }
      ],
      loginHistory: [],
      addLoginHistory: (entry) => {
        set((state) => ({
          loginHistory: [entry, ...state.loginHistory].slice(0, 100) // Keep last 100 logins
        }));
      },
      updateLoginIP: (loginId, ip) => {
        set((state) => ({
          loginHistory: state.loginHistory.map(login =>
            login.id === loginId ? { ...login, ip } : login
          )
        }));
      },
      clearLoginHistory: () => {
        set({ loginHistory: [] });
      },
      resetAuthData: () => {
        set({
          user: null,
          loginHistory: [],
          users: [
            {
              id: SUPER_ADMIN_ID,
              username: SUPER_ADMIN_USERNAME,
              email: 'admin@yasarpack.store',
              password: 'kiuap2026',
              role: 'admin',
              createdAt: new Date().toISOString(),
              balance: 0,
              permissions: getSuperAdminPermissions()
            }
          ]
        });
      },
      login: (username, password) => {
        let found = get().users.find(u => u.username === username.trim());
        if (!found) return false;
        
        // Ensure admin-1 (yasarpack) always has the correct password
        if (found.id === SUPER_ADMIN_ID && !found.password) {
          found = { ...found, password: 'kiuap2026' };
          set((state) => ({
            users: state.users.map(u => u.id === SUPER_ADMIN_ID ? found : u)
          }));
        }
        
        // Check password - for admins with stored password, verify it; for users, accept any password
        if (found.role === 'admin') {
          if (!found.password || found.password !== password) {
            return false;
          }
        }
        
        set({ user: found });
        useAnalyticsStore.getState().recordUnloggedVisit();
        useAnalyticsStore.getState().recordUserConnect(found.username);
        trackUserAction('Connexion', { 
          username: found.username,
          email: found.email,
          role: found.role,
          usersConnected: useAnalyticsStore.getState().connectedUsersCount
        });
        get().addLoginHistory(createLoginEntry(found.id, found.username));
        return true;
      },
      loginAsync: async (username: string, password: string) => {
        const trimmedUsername = username.trim();
        
        // Try backend login first
        try {
          const backendUser = await adminAPI.login(trimmedUsername, password);
          if (backendUser) {
            // Convert backend response to local User format
            const user: User = {
              id: backendUser.id,
              username: backendUser.username,
              email: backendUser.email,
              role: backendUser.role,
              createdAt: backendUser.createdAt,
              balance: 0,
              permissions: backendUser.permissions
            };
            
            set({ user });
            useAnalyticsStore.getState().recordUnloggedVisit();
            useAnalyticsStore.getState().recordUserConnect(user.username);
            trackUserAction('Connexion Backend', { 
              username: user.username,
              email: user.email,
              role: user.role,
              usersConnected: useAnalyticsStore.getState().connectedUsersCount
            });
            get().addLoginHistory(createLoginEntry(user.id, user.username));
            return true;
          }
        } catch (error) {
          console.log('Backend login failed, trying local...');
          // Fallback to local login
        }
        
        // Fallback: Try local login
        return get().login(trimmedUsername, password);
      },
      register: (username, email) => {
        const exists = get().users.find(u => u.username === username || u.email === email);
        if (exists) return false;
        
        const newUser: User = {
          username,
          email,
          role: 'user',
          id: Math.random().toString(36).substring(7),
          createdAt: new Date().toISOString(),
          balance: 0,
        };
        
        set((state) => ({ 
          users: [...state.users, newUser],
          user: newUser
        }));
        
        // Record registration in login history
        get().addLoginHistory(createLoginEntry(newUser.id, newUser.username));
        
        // Track registration and send webhook
        trackUserAction('Inscription', { 
          username: newUser.username,
          email: newUser.email
        });
        
        return true;
      },
      addAdmin: (username, password, permissions) => {
        const normalizedUsername = username.trim();
        const exists = get().users.find(
          u => u.username.toLowerCase() === normalizedUsername.toLowerCase()
        );
        if (!normalizedUsername || password.trim().length < 6) return false;
        if (exists) return false;
        const adminId = Math.random().toString(36).substring(7);
        
        const newAdmin: User = {
          username: normalizedUsername,
          email: `${normalizedUsername}@admin.local`,
          password: password,
          role: 'admin',
          id: adminId,
          createdAt: new Date().toISOString(),
          balance: 0,
          permissions: normalizeAdminPermissions(
            adminId,
            permissions,
            getDefaultAdminPermissions()
          ),
        };
        
        set((state) => ({ users: [...state.users, newAdmin] }));
        return true;
      },
      createAdminAsync: async (contextAdminId, username, password, permissions) => {
        const normalizedUsername = username.trim();
        
        // Try backend creation first
        try {
          const result = await adminAPI.createAdmin(contextAdminId, normalizedUsername, password, permissions);
          if (result && result.id) {
            // Add to local store as well
            const newAdmin: User = {
              id: result.id,
              username: result.username,
              email: result.email,
              password: password,
              role: 'admin',
              createdAt: result.createdAt || new Date().toISOString(),
              balance: 0,
              permissions: result.permissions || permissions || getDefaultAdminPermissions()
            };
            
            set((state) => ({ users: [...state.users, newAdmin] }));
            trackUserAction('Création Admin', {
              admin: contextAdminId,
              newAdmin: normalizedUsername
            });
            return true;
          }
        } catch (error) {
          console.log('Backend admin creation failed, trying local...', error);
          // Fallback to local creation
        }
        
        // Fallback: Try local creation
        return get().addAdmin(normalizedUsername, password, permissions || getDefaultAdminPermissions());
      },
      updateAdminPermissions: (userId, permissions) => {
        set((state) => ({
          users: state.users.map(u =>
            u.id === userId
              ? {
                  ...u,
                  permissions: normalizeAdminPermissions(userId, permissions, u.permissions),
                }
              : u
          )
        }));
      },
      deleteUser: (userId) => {
        set((state) => ({
          users: state.users.filter(u => u.id !== userId)
        }));
      },
      updateUser: (userId, updates) => {
        set((state) => ({
          users: state.users.map(u =>
            u.id === userId ? { ...u, ...updates } : u
          )
        }));
      },
      logout: () => {
        const currentUser = get().user;
        useAnalyticsStore.getState().recordUserDisconnect();
        if (currentUser) {
          trackUserAction('Déconnexion', { 
            username: currentUser.username,
            usersConnected: useAnalyticsStore.getState().connectedUsersCount
          });
        }
        set({ user: null });
      },
    }),
    { 
      name: 'auth-store',
      migrate: (persistedState: any, version: number) => {
        // Ensure admin-1 (yasarpack) always has password and permissions
        if (persistedState && persistedState.users) {
          persistedState.users = persistedState.users.map((u: User) => {
            if (u.id === SUPER_ADMIN_ID) {
              return {
                ...u,
                password: u.password || 'kiuap2026',
                username: SUPER_ADMIN_USERNAME,
                permissions: getSuperAdminPermissions()
              };
            }
            if (u.role === 'admin') {
              return {
                ...u,
                permissions: normalizeAdminPermissions(u.id, u.permissions)
              };
            }
            return u;
          });
        }
        return persistedState as AuthState;
      }
    }
  )
);

export interface Transaction {
  id: string;
  userId: string;
  type: 'paypal_to_crypto' | 'crypto_to_paypal';
  amountFiat: number;
  amountCrypto: number;
  crypto: string;
  status: 'pending' | 'completed' | 'failed';
  date: string;
  destination: string;
}

interface TransactionState {
  transactions: Transaction[];
  addTransaction: (tx: Omit<Transaction, 'id' | 'date' | 'status'>) => void;
  updateStatus: (id: string, status: 'pending' | 'completed' | 'failed') => void;
  updateTransaction: (id: string, updates: Partial<Transaction>) => void;
  resetTransactions: () => void;
}

export const useTransactionStore = create<TransactionState>()(
  persist(
    (set) => ({
      transactions: [],
      addTransaction: (txData) => {
        const newTx = {
          ...txData,
          status: 'pending' as const,
          id: 'TX-' + Math.random().toString(36).substring(2, 8).toUpperCase(),
          date: new Date().toISOString()
        };
        set((state) => ({ transactions: [...state.transactions, newTx] }));
      },
      updateStatus: (id, status) => {
        set((state) => ({
          transactions: state.transactions.map(tx => 
            tx.id === id ? { ...tx, status } : tx
          )
        }));
      },
      updateTransaction: (id, updates) => {
        set((state) => ({
          transactions: state.transactions.map(tx =>
            tx.id === id ? { ...tx, ...updates } : tx
          )
        }));
      },
      resetTransactions: () => {
        set({ transactions: [] });
      }
    }),
    { name: 'tx-store' }
  )
);

export interface DailyStats {
  date: string;
  volume: number;
  unloggedVisits: number;
  connectedUsers: number;
}

export interface Visit {
  id: string;
  timestamp: string;
  ip: string;
  country: string;
  city: string;
  page: string;
  userAgent: string;
  referrer: string;
  language: string;
}

interface AnalyticsState {
  dailyStats: DailyStats[];
  visits: Visit[];
  totalVisits: number;
  connectedUsersCount: number;
  addDailyStats: (stats: DailyStats) => void;
  updateDailyStats: (date: string, updates: Partial<DailyStats>) => void;
  recordUnloggedVisit: () => void;
  recordVisit: (visitData: Omit<Visit, 'id' | 'timestamp'>) => void;
  recordUserConnect: (username: string) => void;
  recordUserDisconnect: () => void;
  resetAnalytics: (userId: string) => boolean;
  resetVisits: (userId: string) => boolean;
  resetTransactions: (userId: string) => boolean;
  resetAll: (userId: string) => boolean;
  getTodayStats: () => DailyStats | null;
}

export const useAnalyticsStore = create<AnalyticsState>()(
  persist(
    (set, get) => ({
      dailyStats: [],
      visits: [],
      totalVisits: 0,
      connectedUsersCount: 0,
      addDailyStats: (stats) => {
        set((state) => {
          const exists = state.dailyStats.find(s => s.date === stats.date);
          if (exists) return state;
          return { dailyStats: [...state.dailyStats, stats] };
        });
      },
      updateDailyStats: (date, updates) => {
        set((state) => ({
          dailyStats: state.dailyStats.map(s =>
            s.date === date ? { ...s, ...updates } : s
          ).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
        }));
      },
      getTodayStats: () => {
        const today = new Date().toISOString().split('T')[0];
        return get().dailyStats.find(s => s.date === today) || null;
      },
      recordVisit: (visitData) => {
        const visit: Visit = {
          id: 'visit_' + Date.now() + '_' + Math.random().toString(36).substring(7),
          timestamp: new Date().toISOString(),
          ...visitData
        };
        
        set((state) => ({
          visits: [visit, ...state.visits].slice(0, 500), // Keep last 500 visits
          totalVisits: state.totalVisits + 1
        }));

        // Update daily stats
        const today = new Date().toISOString().split('T')[0];
        const analyticsState = get();
        const existingStat = analyticsState.dailyStats.find(s => s.date === today);

        set((state) => {
          if (existingStat) {
            return {
              dailyStats: state.dailyStats.map(s =>
                s.date === today ? { ...s, unloggedVisits: s.unloggedVisits + 1 } : s
              )
            };
          }
          return {
            dailyStats: [...state.dailyStats, { date: today, volume: 0, unloggedVisits: 1, connectedUsers: 0 }]
          };
        });
      },
      recordUnloggedVisit: () => {
        const today = new Date().toISOString().split('T')[0];
        set((state) => {
          const existingStat = state.dailyStats.find(s => s.date === today);
          const newTotalVisits = state.totalVisits + 1;
          
          if (existingStat) {
            return {
              dailyStats: state.dailyStats.map(s =>
                s.date === today ? { ...s, unloggedVisits: s.unloggedVisits + 1 } : s
              ),
              totalVisits: newTotalVisits
            };
          }
          return {
            dailyStats: [...state.dailyStats, { date: today, volume: 0, unloggedVisits: 1, connectedUsers: 0 }],
            totalVisits: newTotalVisits
          };
        });
      },
      recordUserConnect: (username: string) => {
        const today = new Date().toISOString().split('T')[0];
        set((state) => {
          const existingStat = state.dailyStats.find(s => s.date === today);
          const newConnectedCount = state.connectedUsersCount + 1;
          
          if (existingStat) {
            return {
              dailyStats: state.dailyStats.map(s =>
                s.date === today ? { ...s, connectedUsers: s.connectedUsers + 1 } : s
              ),
              connectedUsersCount: newConnectedCount
            };
          }
          return {
            dailyStats: [...state.dailyStats, { date: today, volume: 0, unloggedVisits: 0, connectedUsers: 1 }],
            connectedUsersCount: newConnectedCount
          };
        });
      },
      recordUserDisconnect: () => {
        set((state) => ({
          connectedUsersCount: Math.max(0, state.connectedUsersCount - 1)
        }));
      },
      resetAnalytics: (userId: string) => {
        // Only allow reset if the user is admin-1 (yasarpack)
        if (userId !== SUPER_ADMIN_ID) {
          return false;
        }
        
        set({ dailyStats: [], visits: [], totalVisits: 0, connectedUsersCount: 0 });
        return true;
      },
      resetVisits: (userId: string) => {
        // Only allow reset if the user is admin-1 (yasarpack)
        if (userId !== SUPER_ADMIN_ID) {
          return false;
        }
        
        set({ visits: [], totalVisits: 0 });
        return true;
      },
      resetTransactions: (userId: string) => {
        // Only allow reset if the user is admin-1 (yasarpack)
        if (userId !== SUPER_ADMIN_ID) {
          return false;
        }
        
        useTransactionStore.setState({ transactions: [] });
        return true;
      },
      resetAll: (userId: string) => {
        // Only allow reset if the user is admin-1 (yasarpack)
        if (userId !== SUPER_ADMIN_ID) {
          return false;
        }
        
        set({ dailyStats: [], visits: [], totalVisits: 0, connectedUsersCount: 0 });
        useTransactionStore.setState({ transactions: [] });
        useAuthStore.setState({ loginHistory: [] });
        return true;
      }
    }),
    { name: 'analytics-store' }
  )
);
