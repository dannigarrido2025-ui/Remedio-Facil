import { useState, useEffect } from 'react';
import { useApp, Note } from '../context/AppContext';
import { Plus, Trash2, Edit2, X, Save, StickyNote, Calendar, CheckCircle2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { ChildLockModal } from './ChildLockModal';

export function NotesView() {
  const { notes, activeProfile, addNote, updateNote, deleteNote, highContrast, childLockEnabled } = useApp();
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [text, setText] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isChildLockOpen, setIsChildLockOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<{ type: 'edit' | 'delete', data: any } | null>(null);

  const profileNotes = notes.filter(n => n.profileId === activeProfile?.id);

  const handleActionWithLock = (type: 'edit' | 'delete', data: any) => {
    if (childLockEnabled) {
      setPendingAction({ type, data });
      setIsChildLockOpen(true);
    } else {
      if (type === 'edit') startEdit(data);
      if (type === 'delete') deleteNote(data);
    }
  };

  const handleLockSuccess = () => {
    if (pendingAction) {
      if (pendingAction.type === 'edit') startEdit(pendingAction.data);
      if (pendingAction.type === 'delete') deleteNote(pendingAction.data);
      setPendingAction(null);
    }
  };

  const handleSave = () => {
    if (!text.trim()) {
      if (editingNote && !editingNote.text.trim()) {
        deleteNote(editingNote.id);
      }
      setEditingNote(null);
      setText('');
      return;
    }
    
    if (editingNote) {
      updateNote(editingNote.id, text);
      setEditingNote(null);
    }
    setText('');
  };

  // Auto-save effect
  useEffect(() => {
    if (!editingNote || text === editingNote.text) return;
    
    setIsSaving(true);
    const timeout = setTimeout(() => {
      updateNote(editingNote.id, text);
      setIsSaving(false);
    }, 1000);

    return () => clearTimeout(timeout);
  }, [text, editingNote?.id]);

  const startEdit = (note: Note) => {
    setEditingNote(note);
    setText(note.text);
  };

  const startNew = () => {
    const newNote = addNote('');
    if (newNote) {
      setEditingNote(newNote);
      setText('');
    }
  };

  const formatDate = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (editingNote) {
    return (
      <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-300">
        <header className="flex items-center justify-between">
          <button 
            onClick={handleSave}
            className="p-2 -ml-2 text-gray-400"
          >
            <X size={32} />
          </button>
          <div className="flex flex-col items-center">
            <h2 className="text-xl font-bold">Anotação</h2>
            <AnimatePresence>
              {isSaving && (
                <motion.span 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-xs text-green-600 font-bold uppercase tracking-widest"
                >
                  Salvando...
                </motion.span>
              )}
            </AnimatePresence>
          </div>
          <button 
            onClick={handleSave}
            className="p-2 -mr-2 text-green-600"
          >
            <CheckCircle2 size={32} />
          </button>
        </header>

        <div className="space-y-4">
          <textarea
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="Escreva aqui observações importantes sobre o paciente, sintomas, reações ou recomendações médicas..."
            className={cn(
              "w-full h-64 bg-white border-2 border-gray-100 rounded-3xl p-6 text-lg outline-none focus:border-green-500 transition-all resize-none shadow-sm",
              highContrast && "bg-black border-white text-white focus:border-yellow-400"
            )}
            autoFocus
          />

          <button
            onClick={handleSave}
            className={cn(
              "w-full bg-green-600 text-white py-5 rounded-3xl font-bold text-xl shadow-xl shadow-green-200 flex items-center justify-center gap-2 active:scale-95 transition-all",
              highContrast && "bg-white text-black shadow-none"
            )}
          >
            <Save size={24} />
            Concluir
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-gray-500 font-medium">Observações e diário do paciente</p>
        <button
          onClick={startNew}
          className={cn(
            "bg-green-600 text-white p-3 rounded-2xl shadow-lg shadow-green-200 active:scale-95 transition-transform",
            highContrast && "bg-white text-black shadow-none"
          )}
        >
          <Plus size={24} strokeWidth={3} />
        </button>
      </div>

      <div className="grid gap-4">
        {profileNotes.length === 0 ? (
          <div className="text-center py-16 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
            <StickyNote size={64} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500 text-lg">Nenhuma anotação ainda.<br/>Use para registrar sintomas ou avisos.</p>
          </div>
        ) : (
          profileNotes.map(note => (
            <div
              key={note.id}
              className={cn(
                "bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-4 relative group",
                highContrast && "bg-black border-white text-white"
              )}
            >
              <div className="flex items-center gap-2 text-gray-400 text-sm font-bold uppercase tracking-wider">
                <Calendar size={14} />
                {formatDate(note.date)}
              </div>
              
              <p className="text-lg leading-relaxed whitespace-pre-wrap">
                {note.text}
              </p>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => handleActionWithLock('edit', note)}
                  className="p-2 text-gray-300 hover:text-green-600 transition-colors"
                >
                  <Edit2 size={20} />
                </button>
                <button
                  onClick={() => handleActionWithLock('delete', note.id)}
                  className="p-2 text-red-200 hover:text-red-500 transition-colors"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <ChildLockModal 
        isOpen={isChildLockOpen}
        onClose={() => setIsChildLockOpen(false)}
        onSuccess={handleLockSuccess}
        title={pendingAction?.type === 'edit' ? "Desbloquear Edição" : "Desbloquear Remoção"}
      />
    </div>
  );
}
