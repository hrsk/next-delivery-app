import { z } from "zod";
import { defaultParcel, parcelSchema } from "./parcel";

export const cities = [
  "Москва",
  "Санкт-Петербург",
  "Новосибирск",
  "Томск",
] as const;

export const calculationSchema = z.object({
  origin: z.enum(cities, { error: "Выберите город отправки" }),
  destination: z.enum(cities, { error: "Выберите город назначения" }),
  parcel: parcelSchema,
});

export type CalculationValues = z.infer<typeof calculationSchema>;

export const defaultCalculation: CalculationValues = {
  origin: "Москва",
  destination: "Санкт-Петербург",
  parcel: defaultParcel,
};
