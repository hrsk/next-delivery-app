import { createStore } from "zustand/vanilla";
import { z } from "zod";
import { calculationSchema } from "./calculation";
import { contactSchema } from "./contact";
import { addressSchema } from "./address";
import { deliveryServices } from "./services";

export const orderDetailsSchema = z.object({
  calculation: calculationSchema,
  service: z.enum(["express", "standard"]),
  recipient: contactSchema,
  sender: contactSchema,
  pickup: addressSchema,
  destination: addressSchema,
  payer: z.enum(["recipient", "sender"]),
});
const orderSchema = orderDetailsSchema.extend({
  id: z.string().uuid(),
  // Older browser-only orders have no corresponding delivery on the server.
  serverId: z.string().trim().min(1).optional(),
  number: z.string().regex(/^\d+$/),
  createdAt: z.string().datetime(),
  status: z.enum([
    "created",
    "awaitingCourier",
    "delivering",
    "delivered",
    "cancelled",
  ]),
  amount: z.number().nonnegative(),
});
export type OrderDetails = z.infer<typeof orderDetailsSchema>;
export type DeliveryOrder = z.infer<typeof orderSchema>;

type OrdersState = {
  orders: DeliveryOrder[];
  hydrate: () => void;
  createOrder: (details: OrderDetails, serverId?: string) => DeliveryOrder;
  cancelOrder: (id: string) => void;
};

export function createDeliveryOrdersStore() {
  return createStore<OrdersState>()((set, get) => ({
    orders: [],
    cancelOrder: (id) => {
      const orders = get().orders.map((order) =>
        order.id === id && order.status === "created"
          ? { ...order, status: "cancelled" as const }
          : order,
      );
      // The server already confirmed cancellation even if persistence fails.
      set({ orders });
      localStorage.setItem(
        "delivery-orders",
        JSON.stringify({ version: 1, state: { orders } }),
      );
    },
    hydrate: () => {
      try {
        const saved: unknown = JSON.parse(
          localStorage.getItem("delivery-orders") ?? "null",
        );
        const result = z
          .object({
            version: z.literal(1),
            state: z.object({ orders: z.array(orderSchema) }),
          })
          .safeParse(saved);
        if (result.success) set({ orders: result.data.state.orders });
      } catch {
        // Missing or malformed local history starts empty.
      }
    },
    createOrder: (details, serverId) => {
      const values = orderDetailsSchema.parse(details);
      const nextNumber = Math.max(
        Date.now(),
        ...get().orders.map(({ number }) => Number(number) + 1),
      );
      const amount = deliveryServices.find(
        ({ id }) => id === values.service,
      )!.price;
      const order: DeliveryOrder = {
        ...values,
        id: crypto.randomUUID(),
        serverId: orderSchema.shape.serverId.parse(serverId),
        number: String(nextNumber),
        createdAt: new Date().toISOString(),
        status: "created",
        amount,
      };
      // Persist before clearing the draft or displaying success.
      const orders = [order, ...get().orders];
      localStorage.setItem(
        "delivery-orders",
        JSON.stringify({ version: 1, state: { orders } }),
      );
      set({ orders });
      return order;
    },
  }));
}
