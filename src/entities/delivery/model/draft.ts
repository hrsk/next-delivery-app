import { createStore } from "zustand/vanilla";
import { createJSONStorage, persist } from "zustand/middleware";
import { z } from "zod";
import { calculationSchema, defaultCalculation } from "./calculation";
import type { CalculationValues } from "./calculation";
import type { DeliveryService } from "./services";
import { defaultContact, contactDraftSchema } from "./contact";
import type { ContactValues } from "./contact";

const draftSchema = z.object({
  calculation: calculationSchema,
  service: z.enum(["express", "standard"]).nullable(),
  recipient: contactDraftSchema.default(defaultContact),
  sender: contactDraftSchema.default(defaultContact),
});
type DraftValues = z.infer<typeof draftSchema>;

type DeliveryDraftState = DraftValues & {
  startCalculation: (calculation: CalculationValues) => void;
  selectService: (service: DeliveryService) => void;
  updateRecipient: (recipient: ContactValues) => void;
  updateSender: (sender: ContactValues) => void;
};

export function createDeliveryDraftStore() {
  return createStore<DeliveryDraftState>()(
    persist(
      (set, get) => ({
        calculation: defaultCalculation,
        service: null,
        recipient: { ...defaultContact },
        sender: { ...defaultContact },
        startCalculation: (values) => {
          const calculation = calculationSchema.parse(values);
          const unchanged =
            JSON.stringify(calculation) === JSON.stringify(get().calculation);
          set({ calculation, service: unchanged ? get().service : null });
        },
        selectService: (service) => set({ service }),
        updateRecipient: (recipient) => set({ recipient }),
        updateSender: (sender) => set({ sender }),
      }),
      {
        name: "delivery-draft",
        version: 1,
        storage: createJSONStorage(() => sessionStorage),
        skipHydration: true,
        partialize: ({ calculation, service, recipient, sender }) => ({
          calculation,
          service,
          recipient,
          sender,
        }),
        merge: (saved, current) => {
          const result = draftSchema.safeParse(saved);
          return result.success ? { ...current, ...result.data } : current;
        },
      },
    ),
  );
}
