import { z } from "zod";

export const parcelPresets = [
  { name: "Конверт", dimensions: "42х36х5 см", image: "envelope" },
  { name: "Короб XS", dimensions: "17х12х9 см", image: "xs" },
  { name: "Короб S", dimensions: "23х9х10 см", image: "s" },
  { name: "Короб М", dimensions: "33х25х15 см", image: "m" },
  { name: "Короб L", dimensions: "32х25х38 см", image: "l" },
  { name: "Короб XL", dimensions: "60х35х30 см", image: "xl" },
] as const;

export const dimensionFields = [
  { name: "length", label: "Длина", unit: "см" },
  { name: "width", label: "Ширина", unit: "см" },
  { name: "height", label: "Высота", unit: "см" },
  { name: "weight", label: "Вес", unit: "кг" },
] as const;

export const parcelSchema = z
  .object({
    mode: z.enum(["approximate", "exact"]),
    preset: z.enum([
      "Конверт",
      "Короб XS",
      "Короб S",
      "Короб М",
      "Короб L",
      "Короб XL",
    ]),
    length: z.string(),
    width: z.string(),
    height: z.string(),
    weight: z.string(),
  })
  .refine(
    (parcel) =>
      parcel.mode === "approximate" ||
      dimensionFields.every(({ name }) => {
        const value = parcel[name].trim().replace(",", ".");
        return (
          /^\d+(?:\.\d+)?$/.test(value) &&
          Number.isFinite(Number(value)) &&
          Number(value) > 0
        );
      }),
    { error: "Укажите положительные длину, ширину, высоту и вес посылки." },
  );

export type ParcelSelection = z.infer<typeof parcelSchema>;

export const defaultParcel: ParcelSelection = {
  mode: "approximate",
  preset: "Конверт",
  length: "",
  width: "",
  height: "",
  weight: "",
};
