import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp, Profile, User as UserType } from '../context/AppContext';
import { UserPlus, Check, User, X, Save, Edit2, StickyNote, Shield, Plus, Minus } from 'lucide-react';
import { cn } from '../lib/utils';
import { ImagePicker } from './ImagePicker';
import { motion } from 'motion/react';
import { ChildLockModal } from './ChildLockModal';

export function ProfilesView() {
  const navigate = useNavigate();
  const { profiles, activeProfile, setActiveProfile, addProfile, updateProfile, highContrast, childLockEnabled, users, currentUser } = useApp();
  const [isEditing, setIsEditing] = useState<Profile | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [name, setName] = useState('');
  const [photo, setPhoto] = useState<string | undefined>(undefined);
  const [caregivers, setCaregivers] = useState<string[]>([]);
  const [isChildLockOpen, setIsChildLockOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<{ type: 'edit' | 'add', data?: Profile } | null>(null);

  const isAdmin = currentUser?.role === 'admin';

  const filteredProfiles = isAdmin 
    ? profiles 
    : profiles.filter(p => p.caregivers.includes(currentUser?.id || ''));

  const handleActionWithLock = (type: 'edit' | 'add', data?: Profile) => {
    if (childLockEnabled) {
      setPendingAction({ type, data });
      setIsChildLockOpen(true);
    } else {
      if (type === 'edit' && data) startEdit(data);
      if (type === 'add') startAdd();
    }
  };

  const handleLockSuccess = () => {
    if (pendingAction) {
      if (pendingAction.type === 'edit' && pendingAction.data) startEdit(pendingAction.data);
      if (pendingAction.type === 'add') startAdd();
      setPendingAction(null);
    }
  };

  const handleSave = () => {
    if (!name.trim()) return;
    if (isEditing) {
      updateProfile(isEditing.id, { name, photo, caregivers });
      setIsEditing(null);
    } else {
      addProfile({ name, photo });
      setIsAdding(false);
    }
    setName('');
    setPhoto(undefined);
    setCaregivers([]);
  };

  const startEdit = (p: Profile) => {
    setIsEditing(p);
    setName(p.name);
    setPhoto(p.photo);
    setCaregivers(p.caregivers || []);
  };

  const startAdd = () => {
    setIsAdding(true);
    setName('');
    setPhoto(undefined);
    setCaregivers([]);
  };

  const toggleCaregiver = (userId: string) => {
    if (caregivers.includes(userId)) {
      setCaregivers(caregivers.filter(id => id !== userId));
    } else {
      setCaregivers([...caregivers, userId]);
    }
  };

  if (isAdding || isEditing) {
    return (
      <motion.div 
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        className="pb-24"
      >
        <header className="flex items-center justify-between mb-8">
          <button onClick={() => { setIsAdding(false); setIsEditing(null); }} className="p-2 -ml-2 text-gray-400">
            <X size={32} />
          </button>
          <h1 className="text-2xl font-bold">{isEditing ? 'Editar Perfil' : 'Novo Perfil'}</h1>
          <div className="w-10" />
        </header>

        <div className="space-y-8">
          {/* Photo Picker */}
          <div className="space-y-2">
            <label className="text-sm font-bold uppercase tracking-wider text-gray-500 text-center block">Foto do Paciente</label>
            <ImagePicker 
              image={photo}
              onImageChange={setPhoto}
              label="Tirar foto do paciente"
              shape="circle"
            />
          </div>

          {/* Name Input */}
          <div className="space-y-2">
            <label className="text-sm font-bold uppercase tracking-wider text-gray-500">Nome do Paciente</label>
            <input 
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Ex: Maria Silva"
              className={cn(
                "w-full bg-gray-50 border-2 border-transparent rounded-2xl p-4 text-lg font-medium focus:border-green-500 focus:bg-white outline-none transition-all",
                highContrast && "bg-black border-white text-white focus:border-yellow-400"
              )}
            />
          </div>

          {/* Caregivers Selection (Admin only or during edit) */}
          {isEditing && isAdmin && (
            <div className="space-y-4">
              <label className="text-sm font-bold uppercase tracking-wider text-gray-500">Cuidadores Vinculados</label>
              <div className="grid gap-2">
                {users.map(user => {
                  const isLinked = caregivers.includes(user.id);
                  return (
                    <button
                      key={user.id}
                      onClick={() => toggleCaregiver(user.id)}
                      className={cn(
                        "flex items-center justify-between p-4 rounded-2xl border transition-all",
                        isLinked 
                          ? "bg-green-50 border-green-200 text-green-700" 
                          : "bg-gray-50 border-gray-100 text-gray-400"
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "w-10 h-10 rounded-xl flex items-center justify-center",
                          isLinked ? "bg-green-200" : "bg-gray-200"
                        )}>
                          {user.role === 'admin' ? <Shield size={18} /> : <User size={18} />}
                        </div>
                        <div className="text-left">
                          <div className="font-bold">{user.name}</div>
                          <div className="text-[10px] uppercase tracking-widest opacity-60">{user.role}</div>
                        </div>
                      </div>
                      {isLinked ? <Minus size={20} /> : <Plus size={20} />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <button 
            onClick={handleSave}
            disabled={!name.trim()}
            className={cn(
              "w-full bg-green-600 text-white py-5 rounded-3xl font-bold text-xl shadow-xl shadow-green-200 flex items-center justify-center gap-2 active:scale-95 transition-all disabled:opacity-50",
              highContrast && "bg-white text-black shadow-none"
            )}
          >
            <Save size={24} />
            Salvar Perfil
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }}
      className="pb-24"
    >
      <header className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Perfis</h1>
          <p className="text-gray-500 font-medium">Quem está usando o app?</p>
        </div>
        <button 
          onClick={() => handleActionWithLock('add')}
          className={cn(
            "p-3 bg-gradient-to-r from-green-400 to-green-600 text-white rounded-2xl shadow-md active:scale-95 transition-all",
            highContrast && "bg-white text-black shadow-none"
          )}
        >
          <UserPlus size={24} />
        </button>
      </header>

      <div className="grid gap-4">
        {filteredProfiles.map(profile => {
          const isActive = activeProfile?.id === profile.id;
          return (
            <div key={profile.id} className="relative group">
              <button
                onClick={() => { setActiveProfile(profile); navigate('/home'); }}
                className={cn(
                  "w-full bg-white/80 backdrop-blur-lg p-6 rounded-3xl border transition-all flex items-center justify-between text-left shadow-lg",
                  isActive ? "border-green-500 ring-4 ring-green-500/10" : "border-gray-100",
                  highContrast && isActive && "border-yellow-400 bg-black text-white",
                  highContrast && !isActive && "border-white bg-black text-white"
                )}
              >
                <div className="flex items-center gap-4">
                  <div className={cn(
                    "w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold overflow-hidden shrink-0 border-2 border-white shadow-sm",
                    isActive ? "bg-green-600 text-white" : "bg-gray-100 text-gray-400",
                    highContrast && "bg-gray-800 text-white border border-white"
                  )}>
                    {profile.photo ? (
                      <img src={profile.photo} alt={profile.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    ) : (
                      <User size={32} />
                    )}
                  </div>
                  <div className="pr-12">
                    <h3 className="text-xl font-bold truncate">{profile.name}</h3>
                    {isActive && <span className="text-green-600 font-bold text-sm uppercase tracking-wider">Perfil Ativo</span>}
                  </div>
                </div>
                {isActive && (
                  <div className={cn(
                    "w-8 h-8 rounded-full bg-green-500 text-white flex items-center justify-center shrink-0 shadow-sm",
                    highContrast && "bg-yellow-400 text-black"
                  )}>
                    <Check size={20} strokeWidth={3} />
                  </div>
                )}
              </button>
              
              <div className="absolute top-4 right-4 flex gap-2">
                <button 
                  onClick={(e) => { e.stopPropagation(); setActiveProfile(profile); navigate('/notes'); }}
                  className="p-2 text-gray-300 hover:text-green-600 transition-colors"
                  title="Anotações"
                >
                  <StickyNote size={20} />
                </button>
                <button 
                  onClick={(e) => { e.stopPropagation(); handleActionWithLock('edit', profile); }}
                  className="p-2 text-gray-300 hover:text-green-600 transition-colors"
                  title="Editar"
                >
                  <Edit2 size={20} />
                </button>
              </div>
            </div>
          );
        })}

        <button
          onClick={() => handleActionWithLock('add')}
          className={cn(
            "w-full py-8 rounded-3xl border-2 border-dashed border-gray-200 text-gray-400 font-bold flex flex-col items-center justify-center gap-2 active:bg-white/50 transition-colors shadow-sm bg-white/30 backdrop-blur-sm",
            highContrast && "border-white text-white"
          )}
        >
          <UserPlus size={32} />
          <span>Adicionar Novo Perfil</span>
        </button>
      </div>

      <ChildLockModal 
        isOpen={isChildLockOpen}
        onClose={() => setIsChildLockOpen(false)}
        onSuccess={handleLockSuccess}
        title={pendingAction?.type === 'edit' ? "Desbloquear Edição" : "Desbloquear Novo Perfil"}
      />
    </motion.div>
  );
}
