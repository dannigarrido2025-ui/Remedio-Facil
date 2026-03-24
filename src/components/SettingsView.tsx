import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Type, Eye, Bell, ShieldCheck, Lock, Key, LogOut, User, Calendar, Download } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';
import { generateMedicationCalendar, downloadCalendarFile } from '../lib/calendarUtils';

export function SettingsView() {
  const { 
    fontSize, setFontSize, 
    highContrast, setHighContrast,
    childLockEnabled, setChildLockEnabled,
    childLockPin, setChildLockPin,
    currentUser, logout,
    medicines, activeProfile
  } = useApp();

  const [newPin, setNewPin] = useState('');
  const [isSettingPin, setIsSettingPin] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  const handleCalendarSync = () => {
    if (!activeProfile) return;
    
    setIsSyncing(true);
    const profileMeds = medicines.filter(m => m.profileId === activeProfile.id);
    const icsContent = generateMedicationCalendar(profileMeds, activeProfile);
    
    if (icsContent) {
      downloadCalendarFile(icsContent, `remedios-${activeProfile.name.toLowerCase().replace(/\s+/g, '-')}.ics`);
    }
    
    setTimeout(() => setIsSyncing(false), 1500);
  };

  const requestNotificationPermission = async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        // Using a custom toast or just a console log instead of alert
        console.log('Notificações ativadas com sucesso!');
      }
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }}
      className="pb-24"
    >
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Ajustes</h1>
        <p className="text-gray-500 font-medium">Personalize sua experiência</p>
      </header>

      <div className="space-y-6">
        {/* User Session */}
        <section className={cn(
          "bg-white/80 backdrop-blur-lg p-6 rounded-3xl border border-gray-100 shadow-lg",
          highContrast && "bg-black border-white text-white"
        )}>
          <div className="flex items-center gap-3 mb-4">
            <User className="text-green-600" />
            <h3 className="text-xl font-bold">Sessão Ativa</h3>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-bold text-lg">{currentUser?.name}</p>
              <p className="text-sm text-gray-500">{currentUser?.email}</p>
            </div>
            <button
              onClick={logout}
              className={cn(
                "p-4 bg-red-50 text-red-600 rounded-2xl active:scale-95 transition-all flex items-center gap-2 font-bold",
                highContrast && "bg-gray-800 text-white border border-white"
              )}
            >
              <LogOut size={20} />
              Sair
            </button>
          </div>
        </section>

        {/* Font Size */}
        <section className={cn(
          "bg-white/80 backdrop-blur-lg p-6 rounded-3xl border border-gray-100 shadow-lg",
          highContrast && "bg-black border-white text-white"
        )}>
          <div className="flex items-center gap-3 mb-4">
            <Type className="text-green-600" />
            <h3 className="text-xl font-bold">Tamanho da Letra</h3>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setFontSize('normal')}
              className={cn(
                "py-4 rounded-2xl font-bold border-2 transition-all",
                fontSize === 'normal' ? "bg-green-600 text-white border-green-600 shadow-md" : "bg-white/50 text-gray-500 border-gray-100",
                highContrast && fontSize === 'normal' && "bg-white text-black border-white",
                highContrast && fontSize !== 'normal' && "bg-black text-white border-white"
              )}
            >
              Normal
            </button>
            <button
              onClick={() => setFontSize('large')}
              className={cn(
                "py-4 rounded-2xl font-bold border-2 transition-all",
                fontSize === 'large' ? "bg-green-600 text-white border-green-600 shadow-md" : "bg-white/50 text-gray-500 border-gray-100",
                highContrast && fontSize === 'large' && "bg-white text-black border-white",
                highContrast && fontSize !== 'large' && "bg-black text-white border-white"
              )}
            >
              Grande
            </button>
          </div>
        </section>

        {/* High Contrast */}
        <section className={cn(
          "bg-white/80 backdrop-blur-lg p-6 rounded-3xl border border-gray-100 shadow-lg",
          highContrast && "bg-black border-white text-white"
        )}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Eye className="text-green-600" />
              <h3 className="text-xl font-bold">Alto Contraste</h3>
            </div>
            <button
              onClick={() => setHighContrast(!highContrast)}
              className={cn(
                "w-16 h-8 rounded-full relative transition-colors",
                highContrast ? "bg-green-600" : "bg-gray-200"
              )}
            >
              <div className={cn(
                "absolute top-1 w-6 h-6 bg-white rounded-full transition-all shadow-sm",
                highContrast ? "left-9" : "left-1"
              )} />
            </button>
          </div>
        </section>

        {/* Notifications */}
        <section className={cn(
          "bg-white/80 backdrop-blur-lg p-6 rounded-3xl border border-gray-100 shadow-lg",
          highContrast && "bg-black border-white text-white"
        )}>
          <div className="flex items-center gap-3 mb-4">
            <Bell className="text-green-600" />
            <h3 className="text-xl font-bold">Notificações</h3>
          </div>
          <button
            onClick={requestNotificationPermission}
            className={cn(
              "w-full py-4 rounded-2xl bg-gradient-to-r from-green-400 to-green-600 text-white font-bold flex items-center justify-center gap-2 shadow-md active:scale-95 transition-all",
              highContrast && "bg-white text-black shadow-none"
            )}
          >
            Ativar Lembretes
          </button>
        </section>

        {/* Calendar Sync */}
        <section className={cn(
          "bg-white/80 backdrop-blur-lg p-6 rounded-3xl border border-gray-100 shadow-lg",
          highContrast && "bg-black border-white text-white"
        )}>
          <div className="flex items-center gap-3 mb-4">
            <Calendar className="text-green-600" />
            <h3 className="text-xl font-bold">Calendário Nativo</h3>
          </div>
          <p className="text-sm text-gray-500 mb-4">
            Sincronize seus horários com o calendário do seu celular ou computador (Google, Apple, Outlook).
          </p>
          <button
            onClick={handleCalendarSync}
            disabled={isSyncing || !activeProfile}
            className={cn(
              "w-full py-4 rounded-2xl bg-white border-2 border-green-600 text-green-600 font-bold flex items-center justify-center gap-2 shadow-sm active:scale-95 transition-all disabled:opacity-50",
              highContrast && "bg-black border-white text-white"
            )}
          >
            {isSyncing ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
              >
                <Download size={20} />
              </motion.div>
            ) : (
              <Download size={20} />
            )}
            {isSyncing ? 'Gerando arquivo...' : 'Exportar para Calendário'}
          </button>
          {!activeProfile && (
            <p className="text-[10px] text-red-500 mt-2 text-center font-bold">
              Selecione um perfil primeiro para exportar.
            </p>
          )}
        </section>

        {/* Child Lock */}
        <section className={cn(
          "bg-white/80 backdrop-blur-lg p-6 rounded-3xl border border-gray-100 shadow-lg",
          highContrast && "bg-black border-white text-white"
        )}>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <Lock className="text-green-600" />
              <h3 className="text-xl font-bold">Bloqueio Infantil</h3>
            </div>
            <button
              onClick={() => {
                if (!childLockPin && !childLockEnabled) {
                  setIsSettingPin(true);
                } else {
                  setChildLockEnabled(!childLockEnabled);
                }
              }}
              className={cn(
                "w-16 h-8 rounded-full relative transition-colors",
                childLockEnabled ? "bg-green-600" : "bg-gray-200"
              )}
            >
              <div className={cn(
                "absolute top-1 w-6 h-6 bg-white rounded-full transition-all shadow-sm",
                childLockEnabled ? "left-9" : "left-1"
              )} />
            </button>
          </div>

          {isSettingPin ? (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <p className="text-sm text-gray-500">Defina um PIN de 4 dígitos para proteger ações críticas.</p>
              <div className="flex gap-2">
                <input 
                  type="password"
                  maxLength={4}
                  inputMode="numeric"
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                  placeholder="Novo PIN"
                  className={cn(
                    "flex-1 bg-gray-50 border-2 border-transparent rounded-xl p-3 text-center font-bold text-xl tracking-[1em] focus:border-green-500 outline-none transition-all",
                    highContrast && "bg-black border-white text-white"
                  )}
                />
                <button
                  onClick={() => {
                    if (newPin.length === 4) {
                      setChildLockPin(newPin);
                      setChildLockEnabled(true);
                      setIsSettingPin(false);
                      setNewPin('');
                    }
                  }}
                  disabled={newPin.length !== 4}
                  className={cn(
                    "bg-green-600 text-white px-6 rounded-xl font-bold disabled:opacity-50",
                    highContrast && "bg-white text-black"
                  )}
                >
                  Definir
                </button>
              </div>
            </motion.div>
          ) : childLockEnabled && (
            <button
              onClick={() => setIsSettingPin(true)}
              className="flex items-center gap-2 text-green-600 font-bold text-sm"
            >
              <Key size={16} />
              Alterar PIN
            </button>
          )}
        </section>

        {/* About */}
        <div className="text-center py-8">
          <div className="flex items-center justify-center gap-2 text-green-600 font-bold mb-1">
            <ShieldCheck size={20} />
            <span>Remédio Fácil v2.0</span>
          </div>
          <p className="text-gray-400 text-sm">Sua saúde em boas mãos.</p>
        </div>
      </div>
    </motion.div>
  );
}
