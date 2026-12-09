"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useStore } from "zustand";
import { createDeliveryDraftStore } from "../model/draft";
import { createDeliveryOrdersStore } from "../model/orders";

type DraftStore = ReturnType<typeof createDeliveryDraftStore>;
const DraftContext = createContext<{
  store: DraftStore;
  ordersStore: ReturnType<typeof createDeliveryOrdersStore>;
  hydrated: boolean;
} | null>(null);

export function DeliveryDraftProvider({ children }: { children: ReactNode }) {
  const [store] = useState(createDeliveryDraftStore);
  const [ordersStore] = useState(createDeliveryOrdersStore);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let mounted = true;
    void Promise.all([
      store.persist.rehydrate(),
      ordersStore.getState().hydrate(),
    ]).finally(() => {
      if (mounted) setHydrated(true);
    });
    return () => {
      mounted = false;
    };
  }, [store, ordersStore]);

  return (
    <DraftContext.Provider value={{ store, ordersStore, hydrated }}>
      {children}
    </DraftContext.Provider>
  );
}

export function useDeliveryOrders() {
  const context = useContext(DraftContext);
  if (!context) throw new Error("DeliveryDraftProvider is required");
  const state = useStore(context.ordersStore);
  return { ...state, hydrated: context.hydrated };
}

export function useDeliveryDraft() {
  const context = useContext(DraftContext);
  if (!context) throw new Error("DeliveryDraftProvider is required");
  const state = useStore(context.store);
  return { ...state, hydrated: context.hydrated };
}
