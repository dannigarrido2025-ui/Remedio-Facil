import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type User = {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'cuidador';
};

export type Profile = {
  id: string;
  name: string;
  photo?: string;
  caregivers: string[]; // array of userIds
};

export type Medicine = {
  id: string;
  name: string;
  dose: string;
  times: string[]; // HH:mm
  frequency: 'daily' | 'weekly';
  image?: string;
  profileId: string;
};

export type LogStatus = 'taken' | 'missed' | 'pending';

export type MedicationLog = {
  id: string;
  medicineId: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  status: LogStatus;
  profileId: string;
  administeredBy: string; // userId
  administeredName: string; // name
  takenAt: string; // ISO string
};

export type Note = {
  id: string;
  profileId: string;
  text: string;
  date: string; // ISO string
};

type AppContextType = {
  profiles: Profile[];
  activeProfile: Profile | null;
  medicines: Medicine[];
  logs: MedicationLog[];
  notes: Note[];
  users: User[];
  fontSize: 'normal' | 'large';
  highContrast: boolean;
  childLockEnabled: boolean;
  childLockPin: string;
  currentUser: User | null;
  setActiveProfile: (profile: Profile) => void;
  addProfile: (profile: Omit<Profile, 'id' | 'caregivers'>) => void;
  updateProfile: (id: string, profile: Partial<Profile>) => void;
  addMedicine: (medicine: Omit<Medicine, 'id'>) => void;
  updateMedicine: (id: string, medicine: Partial<Medicine>) => void;
  deleteMedicine: (id: string) => void;
  takeMedicine: (medicineId: string, time: string) => void;
  addNote: (text: string) => void;
  updateNote: (id: string, text: string) => void;
  deleteNote: (id: string) => void;
  setFontSize: (size: 'normal' | 'large') => void;
  setHighContrast: (enabled: boolean) => void;
  setChildLockEnabled: (enabled: boolean) => void;
  setChildLockPin: (pin: string) => void;
  login: (user: User) => void;
  logout: () => void;
  addUser: (user: Omit<User, 'id'>) => void;
  deleteUser: (id: string) => void;
  updateUser: (id: string, user: Partial<User>) => void;
};

const AppContext = createContext<AppContextType | undefined>(undefined);

const safeParse = (key: string, fallback: any) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch (error) {
    console.error(`Error parsing localStorage key "${key}":`, error);
    return fallback;
  }
};

export function AppProvider({ children }: { children: ReactNode }) {
  const [users, setUsers] = useState<User[]>(() => {
    const parsed = safeParse('rf_users', null);
    if (parsed) return parsed;
    
    // Default mock users
    return [
      { id: '1', name: 'Maria (Admin)', email: 'maria@email.com', role: 'admin' },
      { id: '2', name: 'João', email: 'joao@email.com', role: 'cuidador' },
      { id: '3', name: 'Ana', email: 'ana@email.com', role: 'cuidador' },
    ];
  });

  const [profiles, setProfiles] = useState<Profile[]>(() => {
    const parsed = safeParse('rf_profiles', null);
    if (parsed) return parsed;
    
    // Default mock profile linked to João and Maria
    return [
      { id: 'p1', name: 'Dona Benta', photo: 'https://picsum.photos/seed/benta/200', caregivers: ['1', '2'] }
    ];
  });

  const [activeProfile, setActiveProfile] = useState<Profile | null>(() => {
    return safeParse('rf_active_profile', profiles[0] || null);
  });

  const [medicines, setMedicines] = useState<Medicine[]>(() => {
    return safeParse('rf_medicines', []);
  });

  const [logs, setLogs] = useState<MedicationLog[]>(() => {
    return safeParse('rf_logs', []);
  });

  const [notes, setNotes] = useState<Note[]>(() => {
    return safeParse('rf_notes', []);
  });

  const [fontSize, setFontSize] = useState<'normal' | 'large'>(() => {
    return (localStorage.getItem('rf_font_size') as 'normal' | 'large') || 'normal';
  });

  const [highContrast, setHighContrast] = useState<boolean>(() => {
    return localStorage.getItem('rf_high_contrast') === 'true';
  });

  const [childLockEnabled, setChildLockEnabled] = useState<boolean>(() => {
    return localStorage.getItem('rf_child_lock_enabled') === 'true';
  });

  const [childLockPin, setChildLockPin] = useState<string>(() => {
    return localStorage.getItem('rf_child_lock_pin') || '';
  });

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const session = safeParse('rf_session', null);
    return session?.logged ? session.user : null;
  });

  useEffect(() => {
    localStorage.setItem('rf_profiles', JSON.stringify(profiles));
    // Sync active profile if it was updated
    if (activeProfile) {
      const current = profiles.find(p => p.id === activeProfile.id);
      if (current && JSON.stringify(current) !== JSON.stringify(activeProfile)) {
        setActiveProfile(current);
      }
    }
  }, [profiles]);

  useEffect(() => {
    localStorage.setItem('rf_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('rf_active_profile', JSON.stringify(activeProfile));
  }, [activeProfile]);

  useEffect(() => {
    localStorage.setItem('rf_medicines', JSON.stringify(medicines));
  }, [medicines]);

  useEffect(() => {
    localStorage.setItem('rf_logs', JSON.stringify(logs));
  }, [logs]);

  useEffect(() => {
    localStorage.setItem('rf_notes', JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    localStorage.setItem('rf_font_size', fontSize);
  }, [fontSize]);

  useEffect(() => {
    localStorage.setItem('rf_high_contrast', String(highContrast));
  }, [highContrast]);

  useEffect(() => {
    localStorage.setItem('rf_child_lock_enabled', String(childLockEnabled));
  }, [childLockEnabled]);

  useEffect(() => {
    localStorage.setItem('rf_child_lock_pin', childLockPin);
  }, [childLockPin]);

  useEffect(() => {
    if (currentUser && activeProfile && currentUser.role !== 'admin') {
      if (!activeProfile.caregivers.includes(currentUser.id)) {
        const available = profiles.find(p => p.caregivers.includes(currentUser.id));
        setActiveProfile(available || null);
      }
    }
  }, [currentUser, profiles]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('rf_session', JSON.stringify({ logged: true, user: currentUser }));
    } else {
      localStorage.removeItem('rf_session');
    }
  }, [currentUser]);

  const addProfile = (p: Omit<Profile, 'id' | 'caregivers'>) => {
    const newProfile: Profile = { ...p, id: crypto.randomUUID(), caregivers: currentUser?.role === 'admin' ? [] : [currentUser?.id || ''] };
    setProfiles([...profiles, newProfile]);
  };

  const updateProfile = (id: string, p: Partial<Profile>) => {
    setProfiles(profiles.map(profile => profile.id === id ? { ...profile, ...p } : profile));
  };

  const addMedicine = (m: Omit<Medicine, 'id'>) => {
    const newMed = { ...m, id: crypto.randomUUID() };
    setMedicines([...medicines, newMed]);
  };

  const updateMedicine = (id: string, m: Partial<Medicine>) => {
    setMedicines(medicines.map(med => med.id === id ? { ...med, ...m } : med));
  };

  const deleteMedicine = (id: string) => {
    setMedicines(medicines.filter(m => m.id !== id));
  };

  const takeMedicine = (medicineId: string, time: string) => {
    if (!currentUser) return;
    const today = new Date().toISOString().split('T')[0];
    const newLog: MedicationLog = {
      id: crypto.randomUUID(),
      medicineId,
      date: today,
      time,
      status: 'taken',
      profileId: activeProfile?.id || '',
      administeredBy: currentUser.id,
      administeredName: currentUser.name,
      takenAt: new Date().toISOString(),
    };
    setLogs([...logs, newLog]);
  };

  const addNote = (text: string) => {
    if (!activeProfile) return null;
    const newNote: Note = {
      id: crypto.randomUUID(),
      profileId: activeProfile.id,
      text,
      date: new Date().toISOString(),
    };
    setNotes([newNote, ...notes]);
    return newNote;
  };

  const updateNote = (id: string, text: string) => {
    setNotes(notes.map(n => n.id === id ? { ...n, text, date: new Date().toISOString() } : n));
  };

  const deleteNote = (id: string) => {
    setNotes(notes.filter(n => n.id !== id));
  };

  const login = (user: User) => {
    setCurrentUser(user);
  };

  const logout = () => {
    setCurrentUser(null);
    setActiveProfile(null);
  };

  const addUser = (u: Omit<User, 'id'>) => {
    const newUser = { ...u, id: crypto.randomUUID() };
    setUsers([...users, newUser]);
    return newUser;
  };

  const deleteUser = (id: string) => {
    setUsers(users.filter(u => u.id !== id));
    // Also remove from profiles
    setProfiles(profiles.map(p => ({
      ...p,
      caregivers: p.caregivers.filter(cid => cid !== id)
    })));
  };

  const updateUser = (id: string, u: Partial<User>) => {
    setUsers(users.map(user => user.id === id ? { ...user, ...u } : user));
  };

  return (
    <AppContext.Provider
      value={{
        profiles,
        activeProfile,
        medicines,
        logs,
        notes,
        users,
        fontSize,
        highContrast,
        childLockEnabled,
        childLockPin,
        currentUser,
        setActiveProfile,
        addProfile,
        updateProfile,
        addMedicine,
        updateMedicine,
        deleteMedicine,
        takeMedicine,
        addNote,
        updateNote,
        deleteNote,
        setFontSize,
        setHighContrast,
        setChildLockEnabled,
        setChildLockPin,
        login,
        logout,
        addUser,
        deleteUser,
        updateUser,
      }}
    >
      <div className={`${fontSize === 'large' ? 'text-xl' : 'text-base'} ${highContrast ? 'contrast-125 grayscale' : ''}`}>
        {children}
      </div>
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}
