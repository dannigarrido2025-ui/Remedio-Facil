import { useState } from 'react';
import { useApp, MedicationLog } from '../context/AppContext';
import { Check, X, Calendar, Download, StickyNote, History, Filter, User } from 'lucide-react';
import { format, parseISO, isToday, isYesterday, subDays, startOfDay } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from '../lib/utils';
import { NotesView } from './NotesView';
import { motion, AnimatePresence } from 'motion/react';

type Tab = 'history' | 'notes';
type FilterRange = '7' | '30' | 'all';

export default function PatientHistoryPage() {
  const { logs, medicines, notes, activeProfile, highContrast } = useApp();
  const [activeTab, setActiveTab] = useState<Tab>('history');
  const [filterRange, setFilterRange] = useState<FilterRange>('all');
  const [showFilters, setShowFilters] = useState(false);

  const exportData = () => {
    const data = {
      profile: activeProfile,
      medicines: medicines.filter(m => m.profileId === activeProfile?.id),
      logs: logs.filter(l => l.profileId === activeProfile?.id),
      notes: notes.filter(n => n.profileId === activeProfile?.id),
      exportedAt: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `remedio_facil_backup_${activeProfile?.name || 'paciente'}_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getFilteredLogs = () => {
    let filtered = logs.filter(l => l.profileId === activeProfile?.id);
    
    if (filterRange !== 'all') {
      const days = parseInt(filterRange);
      const cutoff = subDays(startOfDay(new Date()), days);
      filtered = filtered.filter(l => parseISO(l.date) >= cutoff);
    }

    return filtered.sort((a, b) => {
      const dateCompare = b.date.localeCompare(a.date);
      if (dateCompare !== 0) return dateCompare;
      return b.time.localeCompare(a.time);
    });
  };

  const filteredLogs = getFilteredLogs();

  if (!activeProfile) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center text-gray-400">
          <Calendar size={40} />
        </div>
        <h2 className="text-2xl font-bold">Nenhum perfil selecionado</h2>
        <p className="text-gray-500 max-w-xs">Selecione um paciente na aba de Perfis para ver o histórico.</p>
      </div>
    );
  }

  const groupedLogs = filteredLogs.reduce((acc, log) => {
    if (!acc[log.date]) acc[log.date] = [];
    acc[log.date].push(log);
    return acc;
  }, {} as Record<string, MedicationLog[]>);

  const getDateLabel = (dateStr: string) => {
    const date = parseISO(dateStr);
    if (isToday(date)) return 'Hoje';
    if (isYesterday(date)) return 'Ontem';
    return format(date, "dd 'de' MMMM", { locale: ptBR });
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }}
      className="pb-24"
    >
      <header className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Histórico</h1>
          <p className="text-gray-500 font-medium">Acompanhamento do paciente</p>
        </div>
        <button 
          onClick={exportData}
          className={cn(
            "p-3 bg-gradient-to-r from-green-400 to-green-600 text-white rounded-2xl shadow-md active:scale-95 transition-all",
            highContrast && "bg-white text-black shadow-none"
          )}
          title="Exportar Dados"
        >
          <Download size={24} />
        </button>
      </header>

      {/* Tabs */}
      <div className="flex bg-white/80 backdrop-blur-lg p-1 rounded-2xl mb-8 border border-gray-100 shadow-lg">
        <button
          onClick={() => setActiveTab('history')}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all",
            activeTab === 'history' ? "bg-green-600 text-white shadow-sm" : "text-gray-500"
          )}
        >
          <History size={20} />
          Histórico
        </button>
        <button
          onClick={() => setActiveTab('notes')}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all",
            activeTab === 'notes' ? "bg-green-600 text-white shadow-sm" : "text-gray-500"
          )}
        >
          <StickyNote size={20} />
          Anotações
        </button>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'history' ? (
          <motion.div 
            key="history"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="space-y-8"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">Registros</h2>
              <div className="relative">
                <button 
                  onClick={() => setShowFilters(!showFilters)}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 bg-white/80 backdrop-blur-lg border border-gray-100 rounded-xl text-sm font-bold shadow-lg",
                    showFilters && "border-green-500 text-green-600"
                  )}
                >
                  <Filter size={16} />
                  {filterRange === 'all' ? 'Tudo' : `Últimos ${filterRange} dias`}
                </button>
                
                <AnimatePresence>
                  {showFilters && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.9, y: 10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9, y: 10 }}
                      className="absolute right-0 top-full mt-2 bg-white/90 backdrop-blur-xl border border-gray-100 rounded-2xl shadow-2xl p-2 z-20 w-48"
                    >
                      {[
                        { label: 'Tudo', value: 'all' },
                        { label: 'Últimos 7 dias', value: '7' },
                        { label: 'Últimos 30 dias', value: '30' }
                      ].map(f => (
                        <button
                          key={f.value}
                          onClick={() => { setFilterRange(f.value as FilterRange); setShowFilters(false); }}
                          className={cn(
                            "w-full text-left px-4 py-3 rounded-xl text-sm font-bold transition-colors",
                            filterRange === f.value ? "bg-green-50 text-green-600" : "hover:bg-gray-50"
                          )}
                        >
                          {f.label}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {Object.keys(groupedLogs).length === 0 ? (
              <div className="text-center py-20 bg-white/80 backdrop-blur-lg rounded-3xl border border-gray-100 shadow-lg">
                <Calendar size={64} className="mx-auto text-gray-300 mb-4" />
                <p className="text-gray-500 text-lg">Nenhum registro encontrado.</p>
              </div>
            ) : (
              Object.entries(groupedLogs).map(([date, dayLogs]) => (
                <div key={date} className="space-y-4">
                  <h3 className="text-lg font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-green-500" />
                    {getDateLabel(date)}
                  </h3>
                  
                  <div className="space-y-3">
                    {(dayLogs as MedicationLog[]).map(log => {
                      const med = medicines.find(m => m.id === log.medicineId);
                      return (
                        <div 
                          key={log.id}
                          className={cn(
                            "bg-white/80 backdrop-blur-lg p-5 rounded-3xl border border-gray-100 shadow-lg flex items-center justify-between",
                            highContrast && "bg-black border-white text-white"
                          )}
                        >
                          <div className="flex items-center gap-4">
                            <div className={cn(
                              "w-12 h-12 rounded-2xl flex items-center justify-center",
                              log.status === 'taken' ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600",
                              highContrast && "bg-gray-800 text-white border border-white"
                            )}>
                              {log.status === 'taken' ? <Check size={24} strokeWidth={3} /> : <X size={24} strokeWidth={3} />}
                            </div>
                            <div>
                              <h4 className="text-lg font-bold leading-tight">{med?.name || 'Remédio Removido'}</h4>
                              <p className="text-gray-500 font-medium">{log.time} • {log.status === 'taken' ? 'Tomado' : 'Esquecido'}</p>
                              {log.administeredName && (
                                <p className="text-xs text-green-600 font-bold flex items-center gap-1 mt-1">
                                  <User size={12} />
                                  Administrado por: {log.administeredName}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </motion.div>
        ) : (
          <motion.div 
            key="notes"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            <NotesView />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
