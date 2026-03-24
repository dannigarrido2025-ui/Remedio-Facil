import { useApp } from '../context/AppContext';
import { NotesView } from './NotesView';
import { motion } from 'motion/react';
import { User, StickyNote } from 'lucide-react';

export function NotesPage() {
  const { activeProfile } = useApp();

  if (!activeProfile) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center text-gray-400">
          <StickyNote size={40} />
        </div>
        <h2 className="text-2xl font-bold">Nenhum perfil selecionado</h2>
        <p className="text-gray-500 max-w-xs">Selecione um paciente na aba de Perfis para ver as anotações.</p>
      </div>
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
          <h1 className="text-3xl font-bold tracking-tight">Anotações</h1>
          <p className="text-gray-500 font-medium">Diário de {activeProfile?.name || 'Paciente'}</p>
        </div>
        <div className="w-16 h-16 rounded-full bg-white/80 backdrop-blur-lg border-4 border-white shadow-lg overflow-hidden">
          {activeProfile?.photo ? (
            <img src={activeProfile.photo} alt={activeProfile.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-400">
              <User size={32} />
            </div>
          )}
        </div>
      </header>

      <NotesView />
    </motion.div>
  );
}
