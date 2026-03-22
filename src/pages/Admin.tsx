import { useEffect, useMemo, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import {
  Users,
  DollarSign,
  Activity,
  CheckCircle,
  Clock,
  XCircle,
  Edit2,
  Save,
  X,
  Plus,
  Trash2,
  Eye as EyeIcon,
  LogIn,
  RotateCw,
  AlertTriangle,
} from 'lucide-react';
import { useAuthStore, useTransactionStore, useAnalyticsStore, AdminPermissions } from '../store';

const DEFAULT_NEW_ADMIN_PERMISSIONS: AdminPermissions = {
  editSiteContent: false,
  manageUsers: false,
  manageTransactions: true,
  manageAdmins: false,
  viewAnalytics: true,
  manageSettings: false,
};

const ADMIN_PERMISSION_OPTIONS: Array<{ key: keyof AdminPermissions; label: string }> = [
  { key: 'editSiteContent', label: 'Contenu' },
  { key: 'manageUsers', label: 'Utilisateurs' },
  { key: 'manageTransactions', label: 'Transactions' },
  { key: 'manageAdmins', label: 'Admins' },
  { key: 'viewAnalytics', label: 'Statistiques' },
];

const ADMIN_PERMISSION_LABELS: Record<keyof AdminPermissions, string> = {
  editSiteContent: 'Contenu',
  manageUsers: 'Utilisateurs',
  manageTransactions: 'Transactions',
  manageAdmins: 'Admins',
  viewAnalytics: 'Statistiques',
  manageSettings: 'Parametres avances',
};

type AdminTab = 'dashboard' | 'transactions' | 'users' | 'admins' | 'connexions' | 'analytics' | 'settings';

export const Admin = () => {
  const {
    users,
    loginHistory,
    addAdmin,
    updateAdminPermissions,
    updateUser,
    deleteUser,
    user,
    clearLoginHistory,
    resetAuthData,
  } = useAuthStore();
  const { transactions, updateStatus, updateTransaction, resetTransactions } = useTransactionStore();
  const { dailyStats, updateDailyStats, resetAnalytics, resetAll } = useAnalyticsStore();

  const [tab, setTab] = useState<AdminTab>('dashboard');
  const [editingMode, setEditingMode] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Record<string, any>>({});
  const [showAddAdmin, setShowAddAdmin] = useState(false);
  const [newAdminForm, setNewAdminForm] = useState({ username: '', password: '' });
  const [lastNewLoginId, setLastNewLoginId] = useState<string | null>(null);
  const [previousLength, setPreviousLength] = useState(loginHistory.length);

  const hasAdminAccess = user?.role === 'admin';
  const isSuperAdmin = user?.id === 'admin-1' && user?.username === 'yasarpack';
  const canManageSettings = isSuperAdmin;

  useEffect(() => {
    if (loginHistory.length > previousLength) {
      setLastNewLoginId(loginHistory[0].id);
      setPreviousLength(loginHistory.length);

      const timeoutId = window.setTimeout(() => setLastNewLoginId(null), 3000);
      return () => window.clearTimeout(timeoutId);
    }

    if (loginHistory.length < previousLength) {
      setPreviousLength(loginHistory.length);
    }
  }, [loginHistory, previousLength]);

  const chartData = useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, index) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - index));
      return date.toISOString().split('T')[0];
    });

    return last7Days.map((date) => {
      const stat = dailyStats.find((entry) => entry.date === date);
      return {
        name: new Date(date).toLocaleDateString('fr-FR', { weekday: 'short' }),
        date,
        volume: stat?.volume || 0,
        unloggedVisits: stat?.unloggedVisits || 0,
      };
    });
  }, [dailyStats]);

  const totalVolume = useMemo(() => chartData.reduce((sum, day) => sum + day.volume, 0), [chartData]);
  const totalUnloggedVisits = useMemo(() => chartData.reduce((sum, day) => sum + day.unloggedVisits, 0), [chartData]);
  const admins = useMemo(
    () =>
      [...users.filter((entry) => entry.role === 'admin')].sort((a, b) => {
        if (a.id === 'admin-1') return -1;
        if (b.id === 'admin-1') return 1;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }),
    [users]
  );
  const regularUsers = useMemo(() => users.filter((entry) => entry.role === 'user'), [users]);
  const pendingTransactions = useMemo(() => transactions.filter((entry) => entry.status === 'pending'), [transactions]);
  const completedTransactions = useMemo(() => transactions.filter((entry) => entry.status === 'completed'), [transactions]);

  const getEnabledPermissions = (permissions?: AdminPermissions) => {
    if (!permissions) return [];
    return Object.entries(permissions).filter(([_, value]) => value);
  };

  const handleEditStart = (id: string, data: Record<string, any>) => {
    if (id.startsWith('tx-') && !user?.permissions?.manageTransactions) return alert("Permission refusee.");
    if (id.startsWith('user-') && !user?.permissions?.manageUsers) return alert("Permission refusee.");
    if (id.startsWith('admin-') && !user?.permissions?.manageAdmins) return alert("Permission refusee.");
    setEditingMode(id);
    setEditValues({ ...data });
  };

  const handleEditSave = (id: string) => {
    if (id.startsWith('tx-')) {
      if (!user?.permissions?.manageTransactions) return alert("Permission refusee.");
      updateTransaction(id.replace('tx-', ''), editValues);
      setEditingMode(null);
      return;
    }

    if (id.startsWith('user-')) {
      if (!user?.permissions?.manageUsers) return alert("Permission refusee.");
      updateUser(id.replace('user-', ''), editValues);
      setEditingMode(null);
      return;
    }

    if (id.startsWith('admin-')) {
      if (!user?.permissions?.manageAdmins) return alert("Permission refusee.");
      updateAdminPermissions(id.replace('admin-', ''), editValues.permissions);
      setEditingMode(null);
    }
  };

  const handleDeleteUser = (userId: string) => {
    if (!user?.permissions?.manageUsers) return alert("Permission refusee.");
    deleteUser(userId);
  };

  const handleDeleteAdmin = (adminId: string) => {
    if (!user?.permissions?.manageAdmins) return alert("Permission refusee.");
    deleteUser(adminId);
  };

  const handleUpdateStatus = (transactionId: string, status: 'pending' | 'completed' | 'failed') => {
    if (!user?.permissions?.manageTransactions) return alert("Permission refusee.");
    updateStatus(transactionId, status);
  };

  const handleUpdateDailyStats = (date: string, updates: Partial<{ volume: number; unloggedVisits: number }>) => {
    if (!user?.permissions?.viewAnalytics) return alert("Permission refusee.");
    updateDailyStats(date, updates);
  };

  const handleAddAdmin = () => {
    if (!user?.permissions?.manageAdmins) return alert("Permission refusee.");

    const username = newAdminForm.username.trim();
    const password = newAdminForm.password;

    if (!username || !password) return alert("Nom d'utilisateur et mot de passe requis.");
    if (password.length < 6) return alert('Le mot de passe doit contenir au moins 6 caracteres.');

    const created = addAdmin(username, password, DEFAULT_NEW_ADMIN_PERMISSIONS);
    if (!created) return alert("Creation impossible. Nom deja utilise ou donnees invalides.");

    setNewAdminForm({ username: '', password: '' });
    setShowAddAdmin(false);
  };

  const handleResetStats = () => {
    if (!canManageSettings || !user?.id) return alert('Action reservee a yasarpack.');
    if (!window.confirm('Reinitialiser les visites, transactions et logs de connexion ?')) return;

    const success = resetAll(user.id);
    alert(success ? 'Statistiques reinitialisees.' : 'Echec de la reinitialisation.');
  };

  if (!hasAdminAccess) {
    return (
      <div className="max-w-7xl mx-auto px-4 pb-8 pt-20">
        <div className="bg-red-500/10 border border-red-500/30 rounded-3xl p-8 text-center">
          <h2 className="text-2xl font-bold text-red-500 mb-4">Acces refuse</h2>
          <p className="text-red-400">Vous ne disposez pas des permissions necessaires pour acceder au panel admin.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 pb-8">
      <div className="flex flex-col md:flex-row gap-6 mb-8 overflow-x-auto pb-4">
        <button onClick={() => setTab('dashboard')} className={`px-6 py-3 rounded-xl font-bold transition-all whitespace-nowrap ${tab === 'dashboard' ? 'bg-green-500 text-white' : 'bg-[#141414] text-gray-400 hover:text-white'}`}>Dashboard</button>
        {user?.permissions?.manageTransactions && <button onClick={() => setTab('transactions')} className={`px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2 whitespace-nowrap ${tab === 'transactions' ? 'bg-green-500 text-white' : 'bg-[#141414] text-gray-400 hover:text-white'}`}>Transactions {pendingTransactions.length > 0 && <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">{pendingTransactions.length}</span>}</button>}
        {user?.permissions?.manageUsers && <button onClick={() => setTab('users')} className={`px-6 py-3 rounded-xl font-bold transition-all whitespace-nowrap ${tab === 'users' ? 'bg-green-500 text-white' : 'bg-[#141414] text-gray-400 hover:text-white'}`}>Utilisateurs</button>}
        {user?.permissions?.manageAdmins && <button onClick={() => setTab('admins')} className={`px-6 py-3 rounded-xl font-bold transition-all whitespace-nowrap ${tab === 'admins' ? 'bg-green-500 text-white' : 'bg-[#141414] text-gray-400 hover:text-white'}`}>Admins</button>}
        <button onClick={() => setTab('connexions')} className={`px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2 whitespace-nowrap ${tab === 'connexions' ? 'bg-green-500 text-white' : 'bg-[#141414] text-gray-400 hover:text-white'}`}><LogIn className="w-5 h-5" /> Connexions {loginHistory.length > 0 && <span className="bg-blue-500 text-white text-xs px-2 py-0.5 rounded-full">{loginHistory.length}</span>}</button>
        {user?.permissions?.viewAnalytics && <button onClick={() => setTab('analytics')} className={`px-6 py-3 rounded-xl font-bold transition-all whitespace-nowrap ${tab === 'analytics' ? 'bg-green-500 text-white' : 'bg-[#141414] text-gray-400 hover:text-white'}`}>Analytics</button>}
        {canManageSettings && <button onClick={() => setTab('settings')} className={`px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2 whitespace-nowrap ${tab === 'settings' ? 'bg-red-500 text-white' : 'bg-[#141414] text-gray-400 hover:text-white'}`}><RotateCw className="w-5 h-5" /> Parametres</button>}
      </div>

      {tab === 'dashboard' && (
        <div className="space-y-8">
          <div className="bg-[#141414] border border-gray-800 p-6 rounded-3xl flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-white">Vue d&apos;ensemble admin</h2>
              <p className="text-sm text-gray-400 mt-2">Le reset global efface les visites, les transactions et les logs de connexion.</p>
            </div>
            {canManageSettings && <button onClick={handleResetStats} className="px-5 py-3 bg-red-500 hover:bg-red-600 text-white rounded-xl font-bold transition-all flex items-center justify-center gap-2"><RotateCw className="w-5 h-5" /> Reinitialiser les statistiques</button>}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
            <div className="bg-[#141414] border border-gray-800 p-6 rounded-3xl"><div className="flex items-center justify-between mb-4"><h3 className="text-gray-400 font-medium">Utilisateurs</h3><Users className="w-5 h-5 text-green-500" /></div><div className="text-3xl font-extrabold text-white">{users.length}</div><div className="text-xs text-gray-500 mt-2">{admins.length} admins</div></div>
            <div className="bg-[#141414] border border-gray-800 p-6 rounded-3xl"><div className="flex items-center justify-between mb-4"><h3 className="text-gray-400 font-medium">Volume reel</h3><DollarSign className="w-5 h-5 text-green-500" /></div><div className="text-3xl font-extrabold text-white">{totalVolume.toFixed(2)} EUR</div><div className="text-xs text-gray-500 mt-2">7 derniers jours</div></div>
            <div className="bg-[#141414] border border-gray-800 p-6 rounded-3xl"><div className="flex items-center justify-between mb-4"><h3 className="text-gray-400 font-medium">Tx reussies</h3><Activity className="w-5 h-5 text-green-500" /></div><div className="text-3xl font-extrabold text-white">{completedTransactions.length}</div></div>
            <div className="bg-[#141414] border border-gray-800 p-6 rounded-3xl"><div className="flex items-center justify-between mb-4"><h3 className="text-gray-400 font-medium">En attente</h3><Clock className="w-5 h-5 text-yellow-500" /></div><div className="text-3xl font-extrabold text-white">{pendingTransactions.length}</div></div>
            <div className="bg-[#141414] border border-gray-800 p-6 rounded-3xl"><div className="flex items-center justify-between mb-4"><h3 className="text-gray-400 font-medium">Visites</h3><EyeIcon className="w-5 h-5 text-blue-500" /></div><div className="text-3xl font-extrabold text-white">{totalUnloggedVisits}</div><div className="text-xs text-gray-500 mt-2">Sans connexion</div></div>
          </div>

          <div className="bg-[#141414] border border-gray-800 p-8 rounded-3xl h-[400px]">
            <h3 className="text-xl font-bold mb-6">Volume des 7 derniers jours</h3>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs><linearGradient id="colorVolume" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} /><stop offset="95%" stopColor="#22c55e" stopOpacity={0} /></linearGradient></defs>
                <XAxis dataKey="name" stroke="#4b5563" />
                <YAxis stroke="#4b5563" />
                <Tooltip contentStyle={{ backgroundColor: '#141414', borderColor: '#1f2937', borderRadius: '12px' }} itemStyle={{ color: '#22c55e' }} formatter={(value: number) => `${value.toFixed(2)} EUR`} />
                <Area type="monotone" dataKey="volume" stroke="#22c55e" fillOpacity={1} fill="url(#colorVolume)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-[#141414] border border-gray-800 p-8 rounded-3xl h-[300px]">
            <h3 className="text-xl font-bold mb-6">Visites sans connexion</h3>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#4b5563" />
                <YAxis stroke="#4b5563" />
                <Tooltip contentStyle={{ backgroundColor: '#141414', borderColor: '#1f2937', borderRadius: '12px' }} itemStyle={{ color: '#3b82f6' }} />
                <Bar dataKey="unloggedVisits" fill="#3b82f6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {tab === 'transactions' && (
        user?.permissions?.manageTransactions ? (
          <div className="bg-[#141414] border border-gray-800 rounded-3xl overflow-hidden shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-black text-gray-400 text-sm uppercase">
                    <th className="p-6 font-medium">ID</th>
                    <th className="p-6 font-medium">Date</th>
                    <th className="p-6 font-medium">Type</th>
                    <th className="p-6 font-medium">Montant</th>
                    <th className="p-6 font-medium">Destination</th>
                    <th className="p-6 font-medium">Statut</th>
                    <th className="p-6 font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {transactions.map((entry) => (
                    <tr key={entry.id} className="hover:bg-black/50 transition-colors">
                      <td className="p-6 font-mono text-xs">{entry.id}</td>
                      <td className="p-6 text-sm">
                        {editingMode === `tx-${entry.id}` ? (
                          <input
                            type="datetime-local"
                            value={editValues.date?.slice(0, 16) || entry.date.slice(0, 16)}
                            onChange={(e) => setEditValues({ ...editValues, date: e.target.value })}
                            className="bg-gray-800 text-sm px-2 py-1 rounded text-white"
                          />
                        ) : (
                          new Date(entry.date).toLocaleString('fr-FR')
                        )}
                      </td>
                      <td className="p-6">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${entry.type === 'crypto_to_paypal' ? 'bg-purple-500/10 text-purple-400' : 'bg-blue-500/10 text-blue-400'}`}>
                          {entry.type === 'crypto_to_paypal' ? 'Vente crypto' : 'Achat crypto'}
                        </span>
                      </td>
                      <td className="p-6 font-bold text-white">
                        {editingMode === `tx-${entry.id}` ? (
                          <div className="space-y-1">
                            <input type="number" step="0.01" value={editValues.amountFiat ?? entry.amountFiat} onChange={(e) => setEditValues({ ...editValues, amountFiat: Number(e.target.value) })} className="bg-gray-800 text-sm px-2 py-1 rounded text-white w-full" />
                            <input type="number" step="0.000001" value={editValues.amountCrypto ?? entry.amountCrypto} onChange={(e) => setEditValues({ ...editValues, amountCrypto: Number(e.target.value) })} className="bg-gray-800 text-sm px-2 py-1 rounded text-white w-full" />
                          </div>
                        ) : (
                          <>
                            {entry.amountFiat.toFixed(2)} EUR
                            <br />
                            <span className="text-xs text-gray-500">{entry.amountCrypto.toFixed(6)} {entry.crypto}</span>
                          </>
                        )}
                      </td>
                      <td className="p-6 font-mono text-xs text-green-400 max-w-[180px] truncate">{entry.destination}</td>
                      <td className="p-6">
                        {editingMode === `tx-${entry.id}` ? (
                          <select value={editValues.status || entry.status} onChange={(e) => setEditValues({ ...editValues, status: e.target.value as 'pending' | 'completed' | 'failed' })} className="bg-gray-800 text-sm px-2 py-1 rounded text-white">
                            <option value="pending">pending</option>
                            <option value="completed">completed</option>
                            <option value="failed">failed</option>
                          </select>
                        ) : (
                          <span className={`flex items-center gap-1 text-xs font-bold ${entry.status === 'completed' ? 'text-green-500' : entry.status === 'pending' ? 'text-yellow-500' : 'text-red-500'}`}>
                            {entry.status === 'completed' ? <CheckCircle className="w-4 h-4" /> : entry.status === 'pending' ? <Clock className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                            {entry.status}
                          </span>
                        )}
                      </td>
                      <td className="p-6 flex gap-2">
                        {editingMode === `tx-${entry.id}` ? (
                          <>
                            <button onClick={() => handleEditSave(`tx-${entry.id}`)} className="p-2 bg-green-500/20 hover:bg-green-500/40 text-green-500 rounded-lg transition-colors"><Save className="w-5 h-5" /></button>
                            <button onClick={() => setEditingMode(null)} className="p-2 bg-red-500/20 hover:bg-red-500/40 text-red-500 rounded-lg transition-colors"><X className="w-5 h-5" /></button>
                          </>
                        ) : (
                          <>
                            <button onClick={() => handleEditStart(`tx-${entry.id}`, entry)} className="p-2 bg-blue-500/20 hover:bg-blue-500/40 text-blue-500 rounded-lg transition-colors" title="Editer"><Edit2 className="w-5 h-5" /></button>
                            {entry.status === 'pending' && (
                              <>
                                <button onClick={() => handleUpdateStatus(entry.id, 'completed')} className="p-2 bg-green-500/20 hover:bg-green-500/40 text-green-500 rounded-lg transition-colors" title="Valider"><CheckCircle className="w-5 h-5" /></button>
                                <button onClick={() => handleUpdateStatus(entry.id, 'failed')} className="p-2 bg-red-500/20 hover:bg-red-500/40 text-red-500 rounded-lg transition-colors" title="Refuser"><XCircle className="w-5 h-5" /></button>
                              </>
                            )}
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="bg-red-500/10 border border-red-500/30 rounded-3xl p-8 text-center">
            <h3 className="text-xl font-bold text-red-500 mb-2">Acces refuse</h3>
            <p className="text-red-400">Vous n&apos;avez pas la permission de gerer les transactions.</p>
          </div>
        )
      )}

      {tab === 'users' && (
        user?.permissions?.manageUsers ? (
          <div className="bg-[#141414] border border-gray-800 rounded-3xl overflow-hidden shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-black text-gray-400 text-sm uppercase">
                    <th className="p-6 font-medium">Username</th>
                    <th className="p-6 font-medium">Email</th>
                    <th className="p-6 font-medium">Balance</th>
                    <th className="p-6 font-medium">Creation</th>
                    <th className="p-6 font-medium">Role</th>
                    <th className="p-6 font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {regularUsers.map((entry) => (
                    <tr key={entry.id} className="hover:bg-black/50 transition-colors">
                      <td className="p-6 font-bold text-white">{editingMode === `user-${entry.id}` ? <input type="text" value={editValues.username || entry.username} onChange={(e) => setEditValues({ ...editValues, username: e.target.value })} className="bg-gray-800 text-sm px-2 py-1 rounded text-white" /> : entry.username}</td>
                      <td className="p-6 text-gray-400">{editingMode === `user-${entry.id}` ? <input type="email" value={editValues.email || entry.email} onChange={(e) => setEditValues({ ...editValues, email: e.target.value })} className="bg-gray-800 text-sm px-2 py-1 rounded text-white" /> : entry.email}</td>
                      <td className="p-6 font-bold">{editingMode === `user-${entry.id}` ? <input type="number" step="0.01" value={editValues.balance ?? entry.balance} onChange={(e) => setEditValues({ ...editValues, balance: Number(e.target.value) })} className="bg-gray-800 text-sm px-2 py-1 rounded text-white" /> : `${entry.balance} EUR`}</td>
                      <td className="p-6 text-sm text-gray-400">{new Date(entry.createdAt).toLocaleDateString('fr-FR')}</td>
                      <td className="p-6"><span className="px-3 py-1 rounded-full text-xs font-bold bg-gray-800 text-gray-400">{entry.role}</span></td>
                      <td className="p-6 flex gap-2">
                        {editingMode === `user-${entry.id}` ? (
                          <>
                            <button onClick={() => handleEditSave(`user-${entry.id}`)} className="p-2 bg-green-500/20 hover:bg-green-500/40 text-green-500 rounded-lg transition-colors"><Save className="w-5 h-5" /></button>
                            <button onClick={() => setEditingMode(null)} className="p-2 bg-red-500/20 hover:bg-red-500/40 text-red-500 rounded-lg transition-colors"><X className="w-5 h-5" /></button>
                          </>
                        ) : (
                          <>
                            <button onClick={() => handleEditStart(`user-${entry.id}`, entry)} className="p-2 bg-blue-500/20 hover:bg-blue-500/40 text-blue-500 rounded-lg transition-colors" title="Editer"><Edit2 className="w-5 h-5" /></button>
                            <button onClick={() => handleDeleteUser(entry.id)} className="p-2 bg-red-500/20 hover:bg-red-500/40 text-red-500 rounded-lg transition-colors" title="Supprimer"><Trash2 className="w-5 h-5" /></button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="bg-red-500/10 border border-red-500/30 rounded-3xl p-8 text-center">
            <h3 className="text-xl font-bold text-red-500 mb-2">Acces refuse</h3>
            <p className="text-red-400">Vous n&apos;avez pas la permission de gerer les utilisateurs.</p>
          </div>
        )
      )}
      {tab === 'admins' && (
        user?.permissions?.manageAdmins ? (
          <div className="space-y-6">
            {!showAddAdmin ? (
              <button onClick={() => setShowAddAdmin(true)} className="px-6 py-3 bg-green-500 hover:bg-green-600 text-white rounded-xl font-bold transition-all flex items-center gap-2"><Plus className="w-5 h-5" /> Creer un administrateur</button>
            ) : (
              <div className="bg-[#141414] border border-gray-800 p-8 rounded-3xl">
                <h3 className="text-xl font-bold mb-6">Creer un nouvel administrateur</h3>
                <div className="space-y-4 mb-6">
                  <input type="text" placeholder="Nom d'utilisateur" value={newAdminForm.username} onChange={(e) => setNewAdminForm({ ...newAdminForm, username: e.target.value })} className="w-full bg-gray-900 border border-gray-700 px-4 py-3 rounded-lg text-white placeholder-gray-500" />
                  <input type="password" placeholder="Mot de passe (minimum 6 caracteres)" value={newAdminForm.password} onChange={(e) => setNewAdminForm({ ...newAdminForm, password: e.target.value })} className="w-full bg-gray-900 border border-gray-700 px-4 py-3 rounded-lg text-white placeholder-gray-500" />
                  <div className="space-y-3 pt-4 border-t border-gray-700">
                    <h4 className="font-bold text-white">Permissions appliquees a la creation</h4>
                    <div className="flex items-center justify-between text-sm"><span className="text-gray-300">Voir les statistiques</span><span className="px-2 py-1 rounded bg-green-500/20 text-green-400 font-bold">Oui</span></div>
                    <div className="flex items-center justify-between text-sm"><span className="text-gray-300">Gerer les transactions</span><span className="px-2 py-1 rounded bg-green-500/20 text-green-400 font-bold">Oui</span></div>
                    <div className="flex items-center justify-between text-sm"><span className="text-gray-300">Parametres avances</span><span className="px-2 py-1 rounded bg-red-500/20 text-red-400 font-bold">Non</span></div>
                    <p className="text-xs text-gray-500">Les autres permissions restent desactivees a la creation. Les parametres avances restent bloques pour tous les comptes sauf yasarpack.</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <button onClick={handleAddAdmin} className="px-6 py-3 bg-green-500 hover:bg-green-600 text-white rounded-lg font-bold transition-all">Creer l&apos;administrateur</button>
                  <button onClick={() => setShowAddAdmin(false)} className="px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-bold transition-all">Annuler</button>
                </div>
              </div>
            )}

            <div className="bg-[#141414] border border-gray-800 rounded-3xl overflow-hidden shadow-2xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-black text-gray-400 text-sm uppercase">
                      <th className="p-6 font-medium">Admin</th>
                      <th className="p-6 font-medium">Email</th>
                      <th className="p-6 font-medium">Creation</th>
                      <th className="p-6 font-medium">Permissions</th>
                      <th className="p-6 font-medium">Statut</th>
                      <th className="p-6 font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800">
                    {admins.map((entry) => (
                      <tr key={entry.id} className="hover:bg-black/50 transition-colors align-top">
                        <td className="p-6">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center text-green-500 font-bold">{entry.username.charAt(0).toUpperCase()}</div>
                            <div>
                              <div className="font-bold text-white flex items-center gap-2">
                                {entry.username}
                                {entry.id === 'admin-1' && <span className="px-2 py-1 rounded-full text-[10px] font-bold bg-red-500/20 text-red-400">SUPER ADMIN</span>}
                              </div>
                              <div className="text-xs text-gray-500">{entry.id}</div>
                            </div>
                          </div>
                        </td>
                        <td className="p-6 text-gray-400">{entry.email}</td>
                        <td className="p-6 text-sm text-gray-400">{new Date(entry.createdAt).toLocaleString('fr-FR')}</td>
                        <td className="p-6 min-w-[260px]">
                          {editingMode === `admin-${entry.id}` ? (
                            <div className="space-y-2">
                              {ADMIN_PERMISSION_OPTIONS.map((permission) => (
                                <label key={permission.key} className="flex items-center gap-2 cursor-pointer">
                                  <input type="checkbox" checked={editValues.permissions?.[permission.key] ?? entry.permissions?.[permission.key] ?? false} onChange={(e) => setEditValues({ ...editValues, permissions: { ...(editValues.permissions || entry.permissions || {}), [permission.key]: e.target.checked } })} className="w-4 h-4" />
                                  <span className="text-xs text-gray-300">{permission.label}</span>
                                </label>
                              ))}
                              <p className="text-[11px] text-gray-500">Les parametres avances restent bloques pour tous les comptes sauf yasarpack.</p>
                            </div>
                          ) : (
                            <div className="flex flex-wrap gap-2">
                              {getEnabledPermissions(entry.permissions).map(([key]) => <span key={key} className="text-xs bg-green-500/20 text-green-400 px-2 py-1 rounded">{ADMIN_PERMISSION_LABELS[key as keyof AdminPermissions]}</span>)}
                            </div>
                          )}
                        </td>
                        <td className="p-6"><span className={`px-3 py-1 rounded-full text-xs font-bold ${entry.id === 'admin-1' ? 'bg-red-500/20 text-red-400' : 'bg-blue-500/20 text-blue-400'}`}>{entry.id === 'admin-1' ? 'Super admin' : 'Admin standard'}</span></td>
                        <td className="p-6">
                          {entry.id === 'admin-1' ? (
                            <div className="text-xs text-gray-500 italic">Compte protege</div>
                          ) : editingMode === `admin-${entry.id}` ? (
                            <div className="flex gap-2">
                              <button onClick={() => handleEditSave(`admin-${entry.id}`)} className="p-2 bg-green-500/20 hover:bg-green-500/40 text-green-500 rounded-lg transition-colors"><Save className="w-5 h-5" /></button>
                              <button onClick={() => setEditingMode(null)} className="p-2 bg-red-500/20 hover:bg-red-500/40 text-red-500 rounded-lg transition-colors"><X className="w-5 h-5" /></button>
                            </div>
                          ) : (
                            <div className="flex gap-2">
                              <button onClick={() => handleEditStart(`admin-${entry.id}`, entry)} className="p-2 bg-blue-500/20 hover:bg-blue-500/40 text-blue-500 rounded-lg transition-colors" title="Editer permissions"><Edit2 className="w-5 h-5" /></button>
                              <button onClick={() => handleDeleteAdmin(entry.id)} className="p-2 bg-red-500/20 hover:bg-red-500/40 text-red-500 rounded-lg transition-colors" title="Supprimer"><Trash2 className="w-5 h-5" /></button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-red-500/10 border border-red-500/30 rounded-3xl p-8 text-center">
            <h3 className="text-xl font-bold text-red-500 mb-2">Acces refuse</h3>
            <p className="text-red-400">Vous n&apos;avez pas la permission de gerer les administrateurs.</p>
          </div>
        )
      )}

      {tab === 'connexions' && (
        <div className="bg-[#141414] border border-gray-800 rounded-3xl overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-black text-gray-400 text-sm uppercase">
                  <th className="p-6 font-medium">Utilisateur</th>
                  <th className="p-6 font-medium">Date et heure</th>
                  <th className="p-6 font-medium">Adresse IP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {loginHistory.length === 0 ? (
                  <tr><td colSpan={3} className="p-6 text-center text-gray-500">Aucune connexion enregistree</td></tr>
                ) : (
                  loginHistory.map((entry) => (
                    <tr key={entry.id} className={`transition-colors ${lastNewLoginId === entry.id ? 'bg-green-500/20 hover:bg-green-500/30' : 'hover:bg-black/50'}`}>
                      <td className="p-6 font-bold text-white">{entry.username}</td>
                      <td className="p-6 text-sm text-gray-400">{new Date(entry.timestamp).toLocaleString('fr-FR')}</td>
                      <td className="p-6 font-mono text-xs text-gray-500">Masquee</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {tab === 'analytics' && (
        user?.permissions?.viewAnalytics ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-[#141414] border border-gray-800 p-8 rounded-3xl h-[300px]">
                <h3 className="text-lg font-bold mb-4">Editer le volume par jour</h3>
                <div className="space-y-3 max-h-[250px] overflow-y-auto">
                  {chartData.map((day) => (
                    <div key={day.date} className="flex items-center gap-3 bg-black/50 p-3 rounded">
                      <span className="text-sm font-medium text-gray-400 min-w-16">{day.name}</span>
                      <input type="number" step="0.01" value={editValues[`volume-${day.date}`] ?? day.volume} onChange={(e) => setEditValues({ ...editValues, [`volume-${day.date}`]: Number(e.target.value) })} className="flex-1 bg-gray-800 border border-gray-700 px-3 py-2 rounded text-white" />
                      <button onClick={() => { handleUpdateDailyStats(day.date, { volume: editValues[`volume-${day.date}`] ?? day.volume }); setEditValues({ ...editValues, [`volume-${day.date}`]: undefined }); }} className="p-2 bg-green-500/20 hover:bg-green-500/40 text-green-500 rounded transition-colors"><Save className="w-4 h-4" /></button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-[#141414] border border-gray-800 p-8 rounded-3xl h-[300px]">
                <h3 className="text-lg font-bold mb-4">Editer les visites par jour</h3>
                <div className="space-y-3 max-h-[250px] overflow-y-auto">
                  {chartData.map((day) => (
                    <div key={day.date} className="flex items-center gap-3 bg-black/50 p-3 rounded">
                      <span className="text-sm font-medium text-gray-400 min-w-16">{day.name}</span>
                      <input type="number" value={editValues[`visits-${day.date}`] ?? day.unloggedVisits} onChange={(e) => setEditValues({ ...editValues, [`visits-${day.date}`]: Number(e.target.value) })} className="flex-1 bg-gray-800 border border-gray-700 px-3 py-2 rounded text-white" />
                      <button onClick={() => { handleUpdateDailyStats(day.date, { unloggedVisits: editValues[`visits-${day.date}`] ?? day.unloggedVisits }); setEditValues({ ...editValues, [`visits-${day.date}`]: undefined }); }} className="p-2 bg-green-500/20 hover:bg-green-500/40 text-green-500 rounded transition-colors"><Save className="w-4 h-4" /></button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-red-500/10 border border-red-500/30 rounded-3xl p-8 text-center">
            <h3 className="text-xl font-bold text-red-500 mb-2">Acces refuse</h3>
            <p className="text-red-400">Vous n&apos;avez pas la permission de consulter les statistiques.</p>
          </div>
        )
      )}

      {tab === 'settings' && (
        canManageSettings ? (
          <div className="space-y-6">
            <div className="bg-red-500/10 border border-red-500/30 rounded-3xl p-8">
              <div className="flex items-start gap-4">
                <AlertTriangle className="w-6 h-6 text-red-500 flex-shrink-0 mt-1" />
                <div className="flex-1">
                  <h3 className="text-2xl font-bold text-red-500 mb-2">Zone de reinitialisation</h3>
                  <p className="text-gray-400 mb-6">Ces actions suppriment des donnees stockees localement. Elles ne peuvent pas etre annulees.</p>
                  <div className="space-y-3">
                    <button onClick={() => { if (window.confirm("Supprimer tout l'historique des connexions et tous les utilisateurs sauf yasarpack ?")) { resetAuthData(); alert('Connexions et utilisateurs reinitialises.'); } }} className="w-full bg-red-500/20 hover:bg-red-500/40 border border-red-500/50 text-red-400 px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2 justify-center"><RotateCw className="w-5 h-5" /> Reinitialiser connexions et utilisateurs</button>
                    <button onClick={() => { if (window.confirm("Supprimer tout l'historique des transactions ?")) { resetTransactions(); alert('Transactions reinitialisees.'); } }} className="w-full bg-red-500/20 hover:bg-red-500/40 border border-red-500/50 text-red-400 px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2 justify-center"><RotateCw className="w-5 h-5" /> Reinitialiser les transactions</button>
                    <button onClick={() => { if (!user?.id) return; if (window.confirm("Supprimer tout l'historique analytics et visites ?")) { const success = resetAnalytics(user.id); alert(success ? 'Analytics reinitialises.' : 'Echec de la reinitialisation.'); } }} className="w-full bg-red-500/20 hover:bg-red-500/40 border border-red-500/50 text-red-400 px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2 justify-center"><RotateCw className="w-5 h-5" /> Reinitialiser analytics et visites</button>
                    <button onClick={() => { if (window.confirm('Supprimer uniquement les logs de connexion ?')) { clearLoginHistory(); alert('Logs de connexion reinitialises.'); } }} className="w-full bg-red-500/20 hover:bg-red-500/40 border border-red-500/50 text-red-400 px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2 justify-center"><RotateCw className="w-5 h-5" /> Reinitialiser les logs</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-red-500/10 border border-red-500/30 rounded-3xl p-8 text-center">
            <h3 className="text-xl font-bold text-red-500 mb-2">Acces refuse</h3>
            <p className="text-red-400">Vous n&apos;avez pas la permission d&apos;acceder aux parametres sensibles.</p>
          </div>
        )
      )}
    </div>
  );
};
