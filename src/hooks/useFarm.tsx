import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { loadFarm, saveFarm, type Farm } from '@/lib/backend/farm';
import { useAuth } from '@/hooks/useAuth';

interface FarmContextValue {
  farm: Farm;
  // Apply a change and save it. Throws whatever the change throws, so callers
  // can show the message.
  update: (change: (farm: Farm) => Farm) => Farm;
}

const FarmContext = createContext<FarmContextValue | undefined>(undefined);

const EMPTY: Farm = { pots: [], groups: [], records: [], devices: [], log: [] };

export const FarmProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [farm, setFarm] = useState<Farm>(() => (user ? loadFarm(user.id) : EMPTY));

  useEffect(() => {
    setFarm(user ? loadFarm(user.id) : EMPTY);
  }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const update = useCallback((change: (farm: Farm) => Farm) => {
    const next = change(user ? loadFarm(user.id) : farm);
    if (user) saveFarm(user.id, next);
    setFarm(next);
    return next;
  }, [user, farm]);

  return <FarmContext.Provider value={{ farm, update }}>{children}</FarmContext.Provider>;
};

export const useFarm = () => {
  const ctx = useContext(FarmContext);
  if (!ctx) throw new Error('useFarm must be used inside FarmProvider');
  return ctx;
};
