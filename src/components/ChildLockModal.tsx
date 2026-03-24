import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Lock, X, Check } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface ChildLockModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  title?: string;
}

export function ChildLockModal({ isOpen, onClose, onSuccess, title = "Bloqueio Infantil" }: ChildLockModalProps) {
  const { childLockPin, highContrast } = useApp();
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setPin('');
      setError(false);
    }
  }, [isOpen]);

  const handleNumberClick = (num: string) => {
    if (pin.length < 4) {
      setPin(prev => prev + num);
      setError(false);
    }
  };

  const handleDelete = () => {
    setPin(prev => prev.slice(0, -1));
    setError(false);
  };

  const handleSubmit = () => {
    if (pin === childLockPin) {
      onSuccess();
      onClose();
    } else {
      setError(true);
      setPin('');
      // Haptic feedback or shake animation would be nice here
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        />
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className={cn(
            "relative w-full max-w-sm bg-white rounded-[40px] p-8 shadow-2xl overflow-hidden",
            highContrast && "bg-black border-2 border-white text-white"
          )}
        >
          <button 
            onClick={onClose}
            className="absolute top-6 right-6 p-2 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={24} />
          </button>

          <div className="flex flex-col items-center gap-6">
            <div className={cn(
              "w-20 h-20 rounded-full bg-green-100 flex items-center justify-center text-green-600",
              highContrast && "bg-white text-black"
            )}>
              <Lock size={40} />
            </div>
            
            <div className="text-center">
              <h2 className="text-2xl font-bold mb-2">{title}</h2>
              <p className="text-gray-500">Digite o PIN de 4 dígitos para continuar</p>
            </div>

            <div className="flex gap-4 mb-4">
              {[0, 1, 2, 3].map((i) => (
                <div 
                  key={i}
                  className={cn(
                    "w-4 h-4 rounded-full border-2 transition-all duration-200",
                    pin.length > i ? "bg-green-600 border-green-600" : "border-gray-200",
                    error && "bg-red-500 border-red-500 animate-shake",
                    highContrast && pin.length > i && "bg-white border-white"
                  )}
                />
              ))}
            </div>

            <div className="grid grid-cols-3 gap-4 w-full">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'delete'].map((btn, i) => {
                if (btn === '') return <div key={i} />;
                if (btn === 'delete') {
                  return (
                    <button
                      key={i}
                      onClick={handleDelete}
                      className="h-16 rounded-2xl flex items-center justify-center text-gray-400 active:bg-gray-100 transition-colors"
                    >
                      <X size={24} />
                    </button>
                  );
                }
                return (
                  <button
                    key={i}
                    onClick={() => handleNumberClick(btn)}
                    className={cn(
                      "h-16 rounded-2xl bg-gray-50 text-2xl font-bold active:scale-95 transition-all",
                      highContrast && "bg-gray-800 text-white"
                    )}
                  >
                    {btn}
                  </button>
                );
              })}
            </div>

            <button
              onClick={handleSubmit}
              disabled={pin.length < 4}
              className={cn(
                "w-full bg-green-600 text-white py-4 rounded-2xl font-bold text-lg shadow-lg active:scale-95 transition-all disabled:opacity-50 mt-4",
                highContrast && "bg-white text-black shadow-none"
              )}
            >
              Confirmar
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
