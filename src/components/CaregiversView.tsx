import React, { useState } from 'react';
import { useApp, User } from '../context/AppContext';
import { User as UserIcon, Plus, Trash2, Shield, Mail, ChevronLeft, X, ShieldAlert } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

export function CaregiversView() {
  const { users, currentUser, addUser, deleteUser, highContrast } = useApp();
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState<'admin' | 'cuidador'>('cuidador');

  const isAdmin = currentUser?.role === 'admin';

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
        <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center text-red-600">
          <ShieldAlert size={40} />
        </div>
        <h2 className="text-2xl font-bold">Acesso Restrito</h2>
        <p className="text-gray-500 max-w-xs">Apenas administradores podem gerenciar a equipe de cuidadores.</p>
      </div>
    );
  }

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (newName && newEmail) {
      addUser({
        name: newName,
        email: newEmail,
        role: newRole
      });
      setNewName('');
      setNewEmail('');
      setNewRole('cuidador');
      setIsAdding(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-black tracking-tight">Cuidadores</h2>
          <p className="text-gray-500 font-medium">Equipe de cuidado</p>
        </div>
        {isAdmin && (
          <button
            onClick={() => setIsAdding(true)}
            className={cn(
              "w-12 h-12 bg-green-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-green-200 active:scale-90 transition-all",
              highContrast && "bg-white text-black shadow-none border-2 border-black"
            )}
          >
            <Plus size={24} />
          </button>
        )}
      </div>

      <div className="grid gap-4">
        {users.map((user) => (
          <motion.div
            layout
            key={user.id}
            className="bg-white p-5 rounded-[2rem] border border-gray-100 shadow-sm flex items-center gap-4 group"
          >
            <div className={cn(
              "w-14 h-14 rounded-2xl flex items-center justify-center",
              user.role === 'admin' ? "bg-amber-100 text-amber-600" : "bg-green-100 text-green-600"
            )}>
              {user.role === 'admin' ? <Shield size={28} /> : <UserIcon size={28} />}
            </div>
            <div className="flex-1">
              <div className="font-bold text-gray-900 text-lg">{user.name}</div>
              <div className="flex items-center gap-2 text-gray-400 text-sm font-medium">
                <Mail size={14} />
                {user.email}
              </div>
              <div className={cn(
                "inline-block px-2 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-widest mt-1",
                user.role === 'admin' ? "bg-amber-100 text-amber-700" : "bg-green-100 text-green-700"
              )}>
                {user.role === 'admin' ? 'Administrador' : 'Cuidador'}
              </div>
            </div>
            {isAdmin && user.id !== currentUser?.id && (
              <button
                onClick={() => deleteUser(user.id)}
                className="w-10 h-10 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-xl flex items-center justify-center transition-all"
              >
                <Trash2 size={20} />
              </button>
            )}
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {isAdding && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-md rounded-[3rem] p-8 shadow-2xl"
            >
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-2xl font-black tracking-tight">Novo Cuidador</h3>
                <button onClick={() => setIsAdding(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleAdd} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-gray-400 ml-4">Nome</label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Nome do cuidador"
                    className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:border-green-500 transition-all font-medium"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-gray-400 ml-4">E-mail</label>
                  <input
                    type="email"
                    required
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="email@exemplo.com"
                    className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:border-green-500 transition-all font-medium"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-gray-400 ml-4">Função</label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setNewRole('cuidador')}
                      className={cn(
                        "flex-1 py-3 rounded-xl font-bold border transition-all",
                        newRole === 'cuidador' ? "bg-green-600 text-white border-green-600" : "bg-gray-50 text-gray-400 border-gray-100"
                      )}
                    >
                      Cuidador
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewRole('admin')}
                      className={cn(
                        "flex-1 py-3 rounded-xl font-bold border transition-all",
                        newRole === 'admin' ? "bg-amber-500 text-white border-amber-500" : "bg-gray-50 text-gray-400 border-gray-100"
                      )}
                    >
                      Admin
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-green-600 text-white py-5 rounded-3xl font-bold text-xl shadow-xl shadow-green-200 active:scale-95 transition-all mt-4"
                >
                  Cadastrar
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
