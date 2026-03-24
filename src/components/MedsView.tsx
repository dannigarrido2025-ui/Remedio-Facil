import { useState } from 'react';
import { useApp, Medicine } from '../context/AppContext';
import { Plus, Pill, Trash2, Clock, X, Check, Edit2, Calendar } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { ChildLockModal } from './ChildLockModal';

export function MedsView({ onAdd, onEdit }: { onAdd: () => void, onEdit: (med: Medicine) => void }) {
  const { medicines, profiles, activeProfile, setActiveProfile, highContrast, deleteMedicine, childLockEnabled, currentUser } = useApp();
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [showDeleteToast, setShowDeleteToast] = useState(false);
  const [isChildLockOpen, setIsChildLockOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<{ type: 'edit' | 'delete', data: any } | null>(null);

  const getGoogleCalendarUrl = (med: Medicine, time: string) => {
    const now = new Date();
    const [hours, minutes] = time.split(':').map(Number);
    
    const startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hours, minutes);
    const endDate = new Date(startDate.getTime() + 15 * 60000); // 15 min duration
    
    const formatTime = (date: Date) => date.toISOString().replace(/-|:|\.\d+/g, '');
    
    const details = `Dose: ${med.dose}\nPaciente: ${activeProfile?.name}\nLembrete do app Remédio Fácil.`;
    const text = `Remédio: ${med.name}`;
    
    const url = new URL('https://www.google.com/calendar/render');
    url.searchParams.append('action', 'TEMPLATE');
    url.searchParams.append('text', text);
    url.searchParams.append('details', details);
    url.searchParams.append('dates', `${formatTime(startDate)}/${formatTime(endDate)}`);
    url.searchParams.append('recur', med.frequency === 'daily' ? 'RRULE:FREQ=DAILY' : 'RRULE:FREQ=WEEKLY');
    
    return url.toString();
  };

  const isAdmin = currentUser?.role === 'admin';
  const filteredProfiles = isAdmin 
    ? profiles 
    : profiles.filter(p => p.caregivers.includes(currentUser?.id || ''));

  const profileMeds = medicines.filter(m => m.profileId === activeProfile?.id);

  const handleActionWithLock = (type: 'edit' | 'delete' | 'add', data: any) => {
    if (childLockEnabled) {
      setPendingAction({ type, data });
      setIsChildLockOpen(true);
    } else {
      if (type === 'edit') onEdit(data);
      if (type === 'delete') setConfirmDelete(data);
      if (type === 'add') onAdd();
    }
  };

  const handleLockSuccess = () => {
    if (pendingAction) {
      if (pendingAction.type === 'edit') onEdit(pendingAction.data);
      if (pendingAction.type === 'delete') setConfirmDelete(pendingAction.data);
      if (pendingAction.type === 'add') onAdd();
      setPendingAction(null);
    }
  };

  const handleDelete = (id: string) => {
    deleteMedicine(id);
    setConfirmDelete(null);
    setShowDeleteToast(true);
    setTimeout(() => setShowDeleteToast(false), 3000);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }}
      className="pb-24"
    >
      <header className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Medicamentos</h1>
          <p className="text-gray-500 font-medium">Gerencie seus remédios</p>
        </div>
        <button 
          onClick={() => handleActionWithLock('add', null)}
          className={cn(
            "p-3 bg-gradient-to-r from-green-400 to-green-600 text-white rounded-2xl shadow-md active:scale-95 transition-all",
            highContrast && "bg-white text-black shadow-none"
          )}
        >
          <Plus size={28} strokeWidth={3} />
        </button>
      </header>

      {/* Profile Selector Bar */}
      <div className="flex gap-3 overflow-x-auto pb-4 mb-8 -mx-4 px-4 no-scrollbar">
        {filteredProfiles.map(profile => {
          const isActive = activeProfile?.id === profile.id;
          return (
            <button
              key={profile.id}
              onClick={() => setActiveProfile(profile)}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-full border-2 whitespace-nowrap transition-all shrink-0",
                isActive 
                  ? "bg-green-600 border-green-600 text-white shadow-md" 
                  : "bg-white/80 backdrop-blur-lg border-gray-100 text-gray-500 hover:border-gray-200 shadow-sm",
                highContrast && isActive && "bg-white text-black border-white",
                highContrast && !isActive && "bg-black text-white border-white"
              )}
            >
              <div className="w-6 h-6 rounded-full overflow-hidden bg-gray-200 shrink-0">
                {profile.photo ? (
                  <img src={profile.photo} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gray-100">
                    <Check size={12} className={cn(isActive ? "text-green-600" : "text-gray-400")} />
                  </div>
                )}
              </div>
              <span className="font-bold text-sm">{profile.name}</span>
            </button>
          );
        })}
      </div>

      <div className="grid gap-4">
        {profileMeds.length === 0 ? (
          <div className="text-center py-20 bg-white/80 backdrop-blur-lg rounded-3xl border border-gray-100 shadow-lg">
            <Pill size={64} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500 text-lg">Você ainda não adicionou<br/>nenhum remédio.</p>
            <button 
              onClick={() => handleActionWithLock('add', null)}
              className="mt-6 text-green-600 font-bold text-lg underline"
            >
              Adicionar agora
            </button>
          </div>
        ) : (
          profileMeds.map(med => (
            <div 
              key={med.id}
              className={cn(
                "bg-white/80 backdrop-blur-lg p-5 rounded-3xl border border-gray-100 shadow-lg relative overflow-hidden",
                highContrast && "bg-black border-white text-white"
              )}
            >
              <div className="flex gap-4">
                <div className={cn(
                  "w-16 h-16 rounded-2xl bg-green-50 flex items-center justify-center text-green-600 shrink-0",
                  highContrast && "bg-gray-800 text-white border border-white"
                )}>
                  {med.image ? (
                    <img src={med.image} alt={med.name} className="w-full h-full object-cover rounded-2xl" referrerPolicy="no-referrer" />
                  ) : (
                    <Pill size={32} />
                  )}
                </div>
                <div className="flex-1 pr-12">
                  <h3 className="text-xl font-bold mb-1">{med.name}</h3>
                  <p className="text-gray-500 font-medium mb-3">{med.dose}</p>
                  
                  <div className="flex flex-wrap gap-2">
                    {med.times.map(time => (
                      <a 
                        key={time}
                        href={getGoogleCalendarUrl(med, time)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={cn(
                          "bg-gray-100 px-3 py-1 rounded-lg text-sm font-bold text-gray-600 flex items-center gap-1 hover:bg-green-100 hover:text-green-700 transition-colors",
                          highContrast && "bg-gray-800 text-white border border-white"
                        )}
                        title="Adicionar ao Google Calendar"
                      >
                        <Clock size={14} />
                        {time}
                        <Calendar size={12} className="ml-1 opacity-50" />
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              <div className="absolute top-4 right-4 flex gap-2">
                <button 
                  onClick={() => handleActionWithLock('edit', med)}
                  className="p-2 text-gray-300 hover:text-green-600 transition-colors"
                >
                  <Edit2 size={20} />
                </button>
                <button 
                  onClick={() => handleActionWithLock('delete', med.id)}
                  className="p-2 text-red-200 hover:text-red-500 transition-colors"
                >
                  <Trash2 size={20} />
                </button>
              </div>

              <AnimatePresence>
                {confirmDelete === med.id && (
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 20 }}
                    className="absolute inset-0 bg-white/95 backdrop-blur-sm flex flex-col items-center justify-center p-4 text-center z-10"
                  >
                    <p className="font-bold text-gray-900 mb-4">Deseja remover este medicamento?</p>
                    <div className="flex gap-3 w-full max-w-[240px]">
                      <button 
                        onClick={() => setConfirmDelete(null)}
                        className="flex-1 bg-gray-100 text-gray-600 py-3 rounded-xl font-bold flex items-center justify-center gap-2"
                      >
                        <X size={18} />
                        Cancelar
                      </button>
                      <button 
                        onClick={() => handleDelete(med.id)}
                        className="flex-1 bg-red-500 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2"
                      >
                        <Check size={18} />
                        Remover
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))
        )}
      </div>

      {/* Delete Toast */}
      <AnimatePresence>
        {showDeleteToast && (
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-10 left-4 right-4 bg-red-600 text-white p-4 rounded-2xl flex items-center gap-3 shadow-2xl z-50"
          >
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center shrink-0">
              <Trash2 size={24} />
            </div>
            <p className="font-bold">Medicamento removido com sucesso!</p>
          </motion.div>
        )}
      </AnimatePresence>

      <ChildLockModal 
        isOpen={isChildLockOpen}
        onClose={() => setIsChildLockOpen(false)}
        onSuccess={handleLockSuccess}
        title={
          pendingAction?.type === 'edit' ? "Desbloquear Edição" : 
          pendingAction?.type === 'add' ? "Desbloquear Novo Remédio" : 
          "Desbloquear Remoção"
        }
      />
    </motion.div>
  );
}
