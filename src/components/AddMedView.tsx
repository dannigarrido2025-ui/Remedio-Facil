import { useState, useEffect } from 'react';
import { useApp, Medicine } from '../context/AppContext';
import { X, Save, Clock, Plus, Minus, CheckCircle2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { ImagePicker } from './ImagePicker';
import { motion, AnimatePresence } from 'motion/react';

export function AddMedView({ onBack, medicineToEdit }: { onBack: () => void, medicineToEdit?: Medicine }) {
  const { addMedicine, updateMedicine, activeProfile, highContrast } = useApp();
  const [name, setName] = useState(medicineToEdit?.name || '');
  const [dose, setDose] = useState(medicineToEdit?.dose || '');
  const [times, setTimes] = useState<string[]>(medicineToEdit?.times || ['08:00']);
  const [frequency, setFrequency] = useState<'daily' | 'weekly'>(medicineToEdit?.frequency || 'daily');
  const [image, setImage] = useState<string | undefined>(medicineToEdit?.image);
  const [showToast, setShowToast] = useState(false);

  const handleSave = () => {
    if (!name || !dose) return;
    
    const medData = {
      name,
      dose,
      times,
      frequency,
      image,
      profileId: activeProfile?.id || '',
    };

    if (medicineToEdit) {
      updateMedicine(medicineToEdit.id, medData);
    } else {
      addMedicine(medData);
    }

    setShowToast(true);
    setTimeout(() => {
      onBack();
    }, 1500);
  };

  const addTime = () => setTimes([...times, '12:00']);
  const removeTime = (idx: number) => setTimes(times.filter((_, i) => i !== idx));
  const updateTime = (idx: number, val: string) => {
    const newTimes = [...times];
    newTimes[idx] = val;
    setTimes(newTimes);
  };

  return (
    <div className="pb-24 animate-in slide-in-from-right-4 duration-300">
      <header className="flex items-center justify-between mb-8">
        <button onClick={onBack} className="p-2 -ml-2 text-gray-400">
          <X size={32} />
        </button>
        <h1 className="text-2xl font-bold">{medicineToEdit ? 'Editar Remédio' : 'Novo Remédio'}</h1>
        <div className="w-10" />
      </header>

      <div className="space-y-6">
        {/* Name */}
        <div className="space-y-2">
          <label className="text-sm font-bold uppercase tracking-wider text-gray-500">Nome do Remédio</label>
          <input 
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Ex: Paracetamol"
            className={cn(
              "w-full bg-gray-50 border-2 border-transparent rounded-2xl p-4 text-lg font-medium focus:border-green-500 focus:bg-white outline-none transition-all",
              highContrast && "bg-black border-white text-white focus:border-yellow-400"
            )}
          />
        </div>

        {/* Dose */}
        <div className="space-y-2">
          <label className="text-sm font-bold uppercase tracking-wider text-gray-500">Dose / Instrução</label>
          <input 
            type="text"
            value={dose}
            onChange={e => setDose(e.target.value)}
            placeholder="Ex: 1 comprimido"
            className={cn(
              "w-full bg-gray-50 border-2 border-transparent rounded-2xl p-4 text-lg font-medium focus:border-green-500 focus:bg-white outline-none transition-all",
              highContrast && "bg-black border-white text-white focus:border-yellow-400"
            )}
          />
        </div>

        {/* Times */}
        <div className="space-y-3">
          <label className="text-sm font-bold uppercase tracking-wider text-gray-500">Horários</label>
          <div className="space-y-3">
            {times.map((time, idx) => (
              <div key={idx} className="flex gap-2">
                <div className={cn(
                  "flex-1 bg-gray-50 rounded-2xl p-4 flex items-center gap-3",
                  highContrast && "bg-black border-white border-2"
                )}>
                  <Clock size={20} className="text-gray-400" />
                  <input 
                    type="time"
                    value={time}
                    onChange={e => updateTime(idx, e.target.value)}
                    className="bg-transparent text-lg font-bold outline-none w-full"
                  />
                </div>
                {times.length > 1 && (
                  <button 
                    onClick={() => removeTime(idx)}
                    className="bg-red-50 text-red-500 p-4 rounded-2xl active:scale-95"
                  >
                    <Minus size={24} />
                  </button>
                )}
              </div>
            ))}
            <button 
              onClick={addTime}
              className={cn(
                "w-full py-4 rounded-2xl border-2 border-dashed border-gray-200 text-gray-400 font-bold flex items-center justify-center gap-2",
                highContrast && "border-white text-white"
              )}
            >
              <Plus size={20} />
              Adicionar outro horário
            </button>
          </div>
        </div>

        {/* Frequency */}
        <div className="space-y-2">
          <label className="text-sm font-bold uppercase tracking-wider text-gray-500">Frequência</label>
          <div className="grid grid-cols-2 gap-3">
            <button 
              onClick={() => setFrequency('daily')}
              className={cn(
                "py-4 rounded-2xl font-bold transition-all",
                frequency === 'daily' ? "bg-green-600 text-white shadow-lg shadow-green-100" : "bg-gray-100 text-gray-500",
                highContrast && frequency === 'daily' && "bg-white text-black",
                highContrast && frequency !== 'daily' && "bg-black text-white border-2 border-white"
              )}
            >
              Diário
            </button>
            <button 
              onClick={() => setFrequency('weekly')}
              className={cn(
                "py-4 rounded-2xl font-bold transition-all",
                frequency === 'weekly' ? "bg-green-600 text-white shadow-lg shadow-green-100" : "bg-gray-100 text-gray-500",
                highContrast && frequency === 'weekly' && "bg-white text-black",
                highContrast && frequency !== 'weekly' && "bg-black text-white border-2 border-white"
              )}
            >
              Semanal
            </button>
          </div>
        </div>

        {/* Image Picker */}
        <div className="space-y-2">
          <label className="text-sm font-bold uppercase tracking-wider text-gray-500">Foto do Remédio (Opcional)</label>
          <ImagePicker 
            image={image}
            onImageChange={setImage}
            label="Tirar foto do remédio"
          />
        </div>

        {/* Save Button */}
        <button 
          onClick={handleSave}
          disabled={!name || !dose || showToast}
          className={cn(
            "w-full bg-green-600 text-white py-5 rounded-3xl font-bold text-xl shadow-xl shadow-green-200 flex items-center justify-center gap-2 active:scale-95 transition-all disabled:opacity-50 disabled:shadow-none",
            highContrast && "bg-white text-black shadow-none"
          )}
        >
          <Save size={24} />
          {medicineToEdit ? 'Salvar Alterações' : 'Salvar Remédio'}
        </button>
      </div>

      {/* Toast Notification */}
      <AnimatePresence>
        {showToast && (
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-10 left-4 right-4 bg-gray-900 text-white p-4 rounded-2xl flex items-center gap-3 shadow-2xl z-50"
          >
            <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center shrink-0">
              <CheckCircle2 size={24} />
            </div>
            <p className="font-bold">Medicamento {medicineToEdit ? 'atualizado' : 'cadastrado'} com sucesso!</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
