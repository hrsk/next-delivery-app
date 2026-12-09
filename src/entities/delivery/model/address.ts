import { z } from "zod";

export const addressDraftSchema = z.object({
  street: z.string().max(150),
  house: z.string().max(30),
  apartment: z.string().max(30),
  note: z.string().max(500),
  leaveAtDoor: z.boolean(),
});

export const addressSchema = addressDraftSchema.extend({
  street: z
    .string()
    .trim()
    .min(1, "Введите улицу")
    .max(150, "Не более 150 символов"),
  house: z
    .string()
    .trim()
    .min(1, "Введите номер дома")
    .max(30, "Не более 30 символов"),
  apartment: z.string().trim().max(30, "Не более 30 символов"),
  note: z.string().trim().max(500, "Не более 500 символов"),
});

export type AddressValues = z.infer<typeof addressDraftSchema>;
export const defaultAddress: AddressValues = {
  street: "",
  house: "",
  apartment: "",
  note: "",
  leaveAtDoor: false,
};

export function formatAddress(city: string, address: AddressValues) {
  return [
    `г. ${city}`,
    `ул. ${address.street}`,
    `д. ${address.house}`,
    ...(address.apartment ? [`кв. ${address.apartment}`] : []),
  ].join(", ");
}
