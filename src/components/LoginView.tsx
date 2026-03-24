import React, { useState } from 'react';
import { useApp, User } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { Pill, Mail, Lock, LogIn, User as UserIcon, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

export function LoginView() {
  const { login, users, highContrast, addUser } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState<'select' | 'manual'>('select');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && email) {
      const existingUser = users.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (existingUser) {
        login(existingUser);
      } else {
        const newUser = addUser({
          name,
          email,
          role: 'cuidador'
        });
        login(newUser);
      }
      navigate('/home');
    }
  };

  const handleSelectUser = (user: User) => {
    login(user);
    navigate('/home');
  };

  return (
    <div className={cn(
      "min-h-screen flex flex-col items-center justify-center p-6 bg-gray-50",
      highContrast && "bg-black text-white"
    )}>
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-12">
          <div className={cn(
            "w-20 h-20 bg-green-600 rounded-3xl flex items-center justify-center text-white mx-auto mb-6 shadow-xl shadow-green-200",
            highContrast && "bg-white text-black shadow-none"
          )}>
            <Pill size={40} strokeWidth={2.5} />
          </div>
          <h1 className="text-4xl font-black tracking-tight mb-2">Remédio Fácil</h1>
          <p className="text-gray-500 font-medium">Cuidado compartilhado e seguro</p>
        </div>

        <div className="bg-white rounded-[2.5rem] p-8 shadow-2xl shadow-gray-200 border border-gray-100 mb-8">
          <div className="flex gap-2 mb-8 p-1 bg-gray-100 rounded-2xl">
            <button
              onClick={() => setMode('select')}
              className={cn(
                "flex-1 py-3 rounded-xl font-bold transition-all",
                mode === 'select' ? "bg-white text-green-600 shadow-sm" : "text-gray-400"
              )}
            >
              Selecionar
            </button>
            <button
              onClick={() => setMode('manual')}
              className={cn(
                "flex-1 py-3 rounded-xl font-bold transition-all",
                mode === 'manual' ? "bg-white text-green-600 shadow-sm" : "text-gray-400"
              )}
            >
              Novo Acesso
            </button>
          </div>

          <AnimatePresence mode="wait">
            {mode === 'select' ? (
              <motion.div
                key="select"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-3"
              >
                <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4 px-2">Escolha seu perfil:</p>
                {users.map((user) => (
                  <button
                    key={user.id}
                    onClick={() => handleSelectUser(user)}
                    className="w-full flex items-center gap-4 p-4 bg-gray-50 hover:bg-green-50 border border-gray-100 rounded-2xl transition-all group"
                  >
                    <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                      <UserIcon className="w-6 h-6 text-green-600" />
                    </div>
                    <div className="flex-1 text-left">
                      <div className="font-bold text-gray-900">{user.name}</div>
                      <div className="text-[10px] font-black uppercase tracking-widest text-gray-400">{user.role === 'admin' ? 'Administrador' : 'Cuidador'}</div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-green-600 transition-colors" />
                  </button>
                ))}
              </motion.div>
            ) : (
              <motion.form
                key="manual"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                onSubmit={handleLogin}
                className="space-y-4"
              >
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-gray-400 ml-4">Seu Nome</label>
                  <div className="relative flex items-center bg-gray-50 rounded-2xl border border-gray-100 focus-within:border-green-500 transition-all">
                    <div className="pl-4 text-gray-400">
                      <UserIcon size={20} />
                    </div>
                    <input 
                      type="text" 
                      required
                      value={name}
                      onChange={e => setName(e.target.value)}
                      placeholder="Ex: João Silva"
                      className="w-full p-4 bg-transparent outline-none font-medium"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-gray-400 ml-4">E-mail</label>
                  <div className="relative flex items-center bg-gray-50 rounded-2xl border border-gray-100 focus-within:border-green-500 transition-all">
                    <div className="pl-4 text-gray-400">
                      <Mail size={20} />
                    </div>
                    <input 
                      type="email" 
                      required
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="seu@email.com"
                      className="w-full p-4 bg-transparent outline-none font-medium"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-gray-400 ml-4">Senha</label>
                  <div className="relative flex items-center bg-gray-50 rounded-2xl border border-gray-100 focus-within:border-green-500 transition-all">
                    <div className="pl-4 text-gray-400">
                      <Lock size={20} />
                    </div>
                    <input 
                      type="password" 
                      required
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full p-4 bg-transparent outline-none font-medium"
                    />
                  </div>
                </div>

                <button 
                  type="submit"
                  className="w-full bg-green-600 text-white py-5 rounded-3xl font-bold text-xl shadow-xl shadow-green-200 active:scale-95 transition-all mt-8"
                >
                  Entrar no App
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>

        <p className="text-center text-gray-400 text-sm">
          Acesso protegido para cuidadores e familiares.
        </p>
      </motion.div>
    </div>
  );
}
