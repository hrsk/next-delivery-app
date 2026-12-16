import { z } from "zod";

const cancelOrderRequestSchema = z.object({
  orderId: z.string().trim().min(1),
});
const cancelOrderResponseSchema = z.object({
  success: z.boolean(),
  reason: z.string().optional(),
});

type CancelOrderRequest = z.infer<typeof cancelOrderRequestSchema>;

export class AuthorizationRequiredError extends Error {}

export async function cancelOrderRequest(request: CancelOrderRequest) {
  const token = sessionStorage.getItem("accessToken")?.trim();

  const response = await fetch(
    "https://juniorsbootcamp.ru/api/v1/delivery/orders/cancel",
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: JSON.stringify(cancelOrderRequestSchema.parse(request)),
      signal: AbortSignal.timeout(15_000),
    },
  );

  if (response.status === 401 || (response.status === 403 && !token)) {
    throw new AuthorizationRequiredError();
  }
  if (!response.ok) throw new Error("Не удалось отменить заказ");

  const data = cancelOrderResponseSchema.parse(await response.json());
  if (!data.success) throw new Error("Не удалось отменить заказ");
  return data;
}
