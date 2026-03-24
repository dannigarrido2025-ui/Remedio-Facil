import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { Check, Clock, AlertCircle, Pill, User } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { format, parse, isBefore, isAfter, addMinutes, subMinutes } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export function HomeView() {
  const { activeProfile, medicines, logs, takeMedicine, highContrast, currentUser } = useApp();
  const navigate = useNavigate();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [lastTaken, setLastTaken] = useState<{ name: string, time: string, user: string } | null>(null);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const handleTakeMedicine = (medId: string, medName: string, time: string) => {
    takeMedicine(medId, time);
    setLastTaken({
      name: medName,
      time: format(new Date(), 'HH:mm'),
      user: currentUser?.name || 'Alguém'
    });
    setTimeout(() => setLastTaken(null), 5000);
  };

  const todayStr = format(currentTime, 'yyyy-MM-dd');
  const profileMeds = medicines.filter(m => m.profileId === activeProfile?.id);

  const dailySchedule = profileMeds.flatMap(med => 
    med.times.map(time => {
      const log = logs.find(l => l.medicineId === med.id && l.time === time && l.date === todayStr);
      const medTime = parse(time, 'HH:mm', currentTime);
      
      let status: 'taken' | 'upcoming' | 'overdue' = 'upcoming';
      if (log) status = 'taken';
      else if (isBefore(medTime, subMinutes(currentTime, 30))) status = 'overdue';
      else if (isAfter(medTime, addMinutes(currentTime, 60))) status = 'upcoming';
      
      return { med, time, status };
    })
  ).sort((a, b) => a.time.localeCompare(b.time));

  const nextMed = dailySchedule.find(s => s.status !== 'taken');

  if (!activeProfile) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center text-gray-400">
          <User size={40} />
        </div>
        <h2 className="text-2xl font-bold">Nenhum perfil selecionado</h2>
        <p className="text-gray-500 max-w-xs">Selecione um paciente na aba de Perfis para começar o acompanhamento.</p>
        <button 
          onClick={() => navigate('/profiles')}
          className="bg-green-600 text-white px-8 py-3 rounded-2xl font-bold shadow-lg shadow-green-200"
        >
          Ir para Perfis
        </button>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }}
      className="pb-24"
    >
      {/* Header */}
      <header className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Olá, {activeProfile?.name || 'Visitante'} 👋</h1>
          <p className="text-gray-500 font-medium">{format(currentTime, "EEEE, d 'de' MMMM", { locale: ptBR })}</p>
        </div>
        <div className="w-16 h-16 rounded-full bg-white/80 backdrop-blur-lg border-4 border-white shadow-lg overflow-hidden">
          {activeProfile?.photo ? (
            <img src={activeProfile.photo} alt={activeProfile.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-green-600 font-bold text-2xl">
              {activeProfile?.name?.[0] || '?'}
            </div>
          )}
        </div>
      </header>

      {/* Hero Card */}
      {nextMed && (
        <motion.div 
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className={cn(
            "bg-gradient-to-r from-green-400 to-green-600 rounded-3xl p-6 text-white shadow-xl shadow-green-200 mb-8",
            highContrast && "bg-black border-2 border-white shadow-none"
          )}
        >
          <div className="flex justify-between items-start mb-4">
            <span className="bg-white/20 px-3 py-1 rounded-full text-sm font-semibold backdrop-blur-sm">
              Próximo Remédio
            </span>
            <span className="text-2xl font-bold">{nextMed.time}</span>
          </div>
          <h2 className="text-3xl font-bold mb-1">{nextMed.med.name}</h2>
          <p className="text-green-100 mb-6 text-lg">{nextMed.med.dose}</p>
          
          <button 
            onClick={() => handleTakeMedicine(nextMed.med.id, nextMed.med.name, nextMed.time)}
            className={cn(
              "w-full bg-white text-green-600 py-4 rounded-2xl font-bold text-xl flex items-center justify-center gap-2 active:scale-95 transition-transform shadow-lg",
              highContrast && "bg-white text-black"
            )}
          >
            <Check size={24} strokeWidth={3} />
            Tomar agora
          </button>
        </motion.div>
      )}

      {/* Daily List */}
      <section>
        <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Clock size={20} className="text-green-600" />
          Agenda de Hoje
        </h3>
        
        <div className="space-y-4">
          {dailySchedule.length === 0 ? (
            <div className="text-center py-12 bg-white/80 backdrop-blur-lg rounded-3xl border border-gray-100 shadow-lg">
              <Pill size={48} className="mx-auto text-gray-300 mb-2" />
              <p className="text-gray-500">Nenhum remédio para hoje.</p>
            </div>
          ) : (
            dailySchedule.map((item, idx) => (
              <div 
                key={`${item.med.id}-${item.time}-${idx}`}
                className={cn(
                  "bg-white/80 backdrop-blur-lg p-4 rounded-3xl border border-gray-100 shadow-lg flex items-center justify-between",
                  highContrast && "bg-black border-white text-white"
                )}
              >
                <div className="flex items-center gap-4">
                  <div className={cn(
                    "w-12 h-12 rounded-2xl flex items-center justify-center",
                    item.status === 'taken' ? "bg-green-100 text-green-600" : 
                    item.status === 'overdue' ? "bg-red-100 text-red-600" : "bg-blue-100 text-blue-600",
                    highContrast && "bg-gray-800 text-white border border-white"
                  )}>
                    {item.status === 'taken' ? <Check size={24} /> : 
                     item.status === 'overdue' ? <AlertCircle size={24} /> : <Clock size={24} />}
                  </div>
                  <div>
                    <h4 className="font-bold text-lg">{item.med.name}</h4>
                    <p className="text-gray-500 font-medium">{item.med.dose} • {item.time}</p>
                  </div>
                </div>
                
                {item.status !== 'taken' && (
                  <button 
                    onClick={() => handleTakeMedicine(item.med.id, item.med.name, item.time)}
                    className={cn(
                      "bg-white/50 backdrop-blur-sm p-3 rounded-xl text-gray-400 active:bg-green-50 active:text-green-600 shadow-sm border border-gray-100",
                      highContrast && "bg-gray-800 text-white border border-white"
                    )}
                  >
                    <Check size={24} />
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </section>

      {/* Feedback Toast */}
      <AnimatePresence>
        {lastTaken && (
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-24 left-4 right-4 bg-gray-900 text-white p-4 rounded-2xl flex items-center gap-3 shadow-2xl z-50"
          >
            <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center shrink-0">
              <Check size={24} />
            </div>
            <div>
              <p className="font-bold">{lastTaken.name} registrado!</p>
              <p className="text-xs text-gray-400 flex items-center gap-1">
                <User size={12} />
                Por {lastTaken.user} às {lastTaken.time}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
