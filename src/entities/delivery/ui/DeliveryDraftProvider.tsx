"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useStore } from "zustand";
import { createDeliveryDraftStore } from "../model/draft";

type DraftStore = ReturnType<typeof createDeliveryDraftStore>;
const DraftContext = createContext<{
  store: DraftStore;
  hydrated: boolean;
} | null>(null);

export function DeliveryDraftProvider({ children }: { children: ReactNode }) {
  const [store] = useState(createDeliveryDraftStore);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let mounted = true;
    void Promise.resolve(store.persist?.rehydrate()).finally(() => {
      if (mounted) setHydrated(true);
    });
    return () => {
      mounted = false;
    };
  }, [store]);

  return (
    <DraftContext.Provider value={{ store, hydrated }}>
      {children}
    </DraftContext.Provider>
  );
}

export function useDeliveryDraft() {
  const context = useContext(DraftContext);
  if (!context) throw new Error("DeliveryDraftProvider is required");
  const state = useStore(context.store);
  return { ...state, hydrated: context.hydrated };
}
