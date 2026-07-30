import React, { useState } from 'react';
import { Flame, Lock, User as UserIcon, ShieldAlert, CheckCircle, Chrome } from 'lucide-react';
import { User, UserRole } from '../../types';

interface LoginModalProps {
  onLoginSuccess: (user: User, token: string) => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ onLoginSuccess }) => {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('123456');
  const [selectedRole, setSelectedRole] = useState<UserRole>('Admin');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    setTimeout(() => {
      if (password !== '123456' && password !== 'admin') {
        setError('Invalid credentials. Password is 123456');
        setLoading(false);
        return;
      }

      const mockUser: User = {
        id: `u-${username}`,
        username,
        name: username === 'admin' ? 'System Administrator' : username === 'operator' ? 'Duty Operator' : 'Monitor Viewer',
        role: selectedRole,
        email: `${username}@firedetect.ai`
      };

      onLoginSuccess(mockUser, 'mock_jwt_token_2026');
      setLoading(false);
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
      <div className="w-full max-w-md glass-panel p-8 rounded-2xl border border-slate-700/80 shadow-2xl relative overflow-hidden">
        {/* Glow accent */}
        <div className="absolute -top-20 -left-20 w-40 h-40 bg-orange-600/30 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -right-20 w-40 h-40 bg-red-600/30 rounded-full blur-3xl pointer-events-none" />

        <div className="text-center mb-6">
          <div className="inline-flex p-3 rounded-2xl bg-gradient-to-tr from-orange-600 to-red-600 mb-3 shadow-lg shadow-orange-600/40">
            <Flame className="w-8 h-8 text-white animate-bounce" />
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight text-white">AI Fire Platform</h2>
          <p className="text-xs text-slate-400 mt-1">Lightweight CPU 2C/4T YOLOv8 Core Engine</p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-950/80 border border-red-800 text-red-300 text-xs flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Select Role</label>
            <div className="grid grid-cols-3 gap-2">
              {(['Admin', 'Operator', 'Viewer'] as UserRole[]).map((role) => (
                <button
                  type="button"
                  key={role}
                  onClick={() => setSelectedRole(role)}
                  className={`py-2 px-3 rounded-xl text-xs font-bold transition-all ${
                    selectedRole === role
                      ? 'bg-orange-600 text-white shadow-md shadow-orange-600/30 border border-orange-400'
                      : 'bg-slate-900/80 text-slate-400 border border-slate-800 hover:text-slate-200'
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Username</label>
            <div className="relative">
              <UserIcon className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl glass-input text-xs"
                placeholder="admin / operator / viewer"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl glass-input text-xs"
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 text-white font-bold text-xs tracking-wider uppercase transition-all shadow-lg shadow-orange-600/30 flex items-center justify-center gap-2"
          >
            {loading ? 'Authenticating...' : 'Sign In To Control Center'}
          </button>
        </form>

        <div className="mt-4 pt-4 border-t border-slate-800 text-center">
          <button
            type="button"
            onClick={() => {
              setUsername('admin');
              setPassword('123456');
            }}
            className="text-xs text-slate-400 hover:text-orange-400 flex items-center justify-center gap-1.5 mx-auto"
          >
            <Chrome className="w-3.5 h-3.5" />
            <span>Fast Sign-in as Demo Admin (123456)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
