import React from 'react';
import { Users, Shield, Key, UserCheck, Plus } from 'lucide-react';
import { User, UserRole } from '../../types';

interface UserManagementViewProps {
  users: User[];
  currentRole: UserRole;
}

export const UserManagementView: React.FC<UserManagementViewProps> = ({ users, currentRole }) => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-100">User Access & Role Control</h2>
          <p className="text-xs text-slate-400">Admin, Operator & Viewer privileges management</p>
        </div>
      </div>

      <div className="glass-panel rounded-2xl border border-slate-800 p-5">
        <div className="space-y-3">
          {users.map((u) => (
            <div
              key={u.id}
              className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between"
            >
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-orange-400">
                  {u.name.charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-bold text-white">{u.name}</p>
                  <p className="text-xs text-slate-400 font-mono">{u.email}</p>
                </div>
              </div>

              <span className={`px-3 py-1 rounded-lg text-xs font-mono font-bold ${
                u.role === 'Admin' ? 'bg-purple-950 text-purple-400 border border-purple-800' :
                u.role === 'Operator' ? 'bg-amber-950 text-amber-400 border border-amber-800' :
                'bg-slate-800 text-slate-400'
              }`}>
                ROLE: {u.role}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
