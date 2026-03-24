import { useState, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AppProvider, useApp, Medicine } from './context/AppContext';
import { BottomNav } from './components/BottomNav';
import { HomeView } from './components/HomeView';
import { MedsView } from './components/MedsView';
import PatientHistoryPage from './components/PatientHistoryPage';
import { ProfilesView } from './components/ProfilesView';
import { SettingsView } from './components/SettingsView';
import { AddMedView } from './components/AddMedView';
import { NotesPage } from './components/NotesPage';
import { LoginView } from './components/LoginView';
import { CaregiversView } from './components/CaregiversView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { cn } from './lib/utils';
import { motion, AnimatePresence } from 'motion/react';

function LoadingScreen() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6 text-center">
      <div className="w-16 h-16 border-4 border-green-600 border-t-transparent rounded-full animate-spin mb-4" />
      <h2 className="text-xl font-bold text-gray-900">Carregando...</h2>
      <p className="text-gray-500">Sua saúde em boas mãos.</p>
    </div>
  );
}

function AppContent() {
  const location = useLocation();
  const navigate = useNavigate();
  const [isAddingMed, setIsAddingMed] = useState(false);
  const [medicineToEdit, setMedicineToEdit] = useState<Medicine | undefined>(undefined);
  const { highContrast, activeProfile, currentUser } = useApp();

  console.log("App carregando na rota:", location.pathname);

  const isLoginPage = location.pathname === '/login';

  if (!currentUser && !isLoginPage) {
    return <Navigate to="/login" replace />;
  }

  if (currentUser && isLoginPage) {
    return <Navigate to="/home" replace />;
  }

  const handleEdit = (med: Medicine) => {
    setMedicineToEdit(med);
    setIsAddingMed(true);
  };

  const handleBack = () => {
    setIsAddingMed(false);
    setMedicineToEdit(undefined);
  };

  const activeTab = location.pathname.split('/')[1] || 'home';

  return (
    <div className={cn(
      "min-h-screen bg-gray-50 font-sans selection:bg-green-100 transition-colors duration-500",
      highContrast && "bg-black"
    )}>
      <main className="max-w-md mx-auto px-6 pt-10 pb-24">
        <AnimatePresence mode="wait">
          {isAddingMed ? (
            <motion.div
              key="add-med"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
            >
              <AddMedView onBack={handleBack} medicineToEdit={medicineToEdit} />
            </motion.div>
          ) : (
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
            >
              <Suspense fallback={<LoadingScreen />}>
                <Routes location={location}>
                  <Route path="/" element={<Navigate to="/home" replace />} />
                  <Route path="/login" element={<LoginView />} />
                  <Route path="/home" element={<HomeView />} />
                  <Route path="/meds" element={<MedsView onAdd={() => setIsAddingMed(true)} onEdit={handleEdit} />} />
                  <Route path="/history" element={<PatientHistoryPage />} />
                  <Route path="/notes" element={<NotesPage />} />
                  <Route path="/profiles" element={<ProfilesView />} />
                  <Route path="/cuidadores" element={<CaregiversView />} />
                  <Route path="/settings" element={<SettingsView />} />
                </Routes>
              </Suspense>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
      
      {!isAddingMed && !isLoginPage && (
        <BottomNav activeTab={activeTab} onTabChange={(tab) => navigate(`/${tab}`)} />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <BrowserRouter>
          <AppContent />
        </BrowserRouter>
      </AppProvider>
    </ErrorBoundary>
  );
}
