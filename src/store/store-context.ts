import { createContext, useContext } from 'react';
import type { RootStore } from './root-store';

export const StoreContext = createContext<RootStore | null>(null);

export function useStores(): RootStore {
  const stores = useContext(StoreContext);

  if (!stores) {
    throw new Error('StoreContext is not provided');
  }

  return stores;
}
