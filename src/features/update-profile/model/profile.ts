import { z } from "zod";

const requiredText = z
  .string()
  .trim()
  .min(1, "Заполните поле")
  .max(100, "Не более 100 символов");
const name = requiredText.regex(
  /^[\p{L}\p{M} '\u2019-]+$/u,
  "Используйте буквы, пробел, дефис или апостроф — без цифр",
);

export const profileSchema = z.object({
  lastName: name,
  firstName: name,
  middleName: name,
  phone: requiredText.refine(
    (value) =>
      /^[+\d\s()-]+$/.test(value) &&
      /^[78]\d{10}$/.test(value.replaceAll(/\D/g, "")),
    "Введите телефон в формате +7 999 123 45 67",
  ),
  email: z
    .string()
    .trim()
    .max(254, "Не более 254 символов")
    .refine(
      (value) => value === "" || z.email().safeParse(value).success,
      "Введите корректный email",
    ),
  city: requiredText.regex(
    /^[\p{L}\p{M} '\u2019-]+$/u,
    "Используйте буквы, пробел, дефис или апостроф — без цифр",
  ),
});

export type ProfileValues = z.infer<typeof profileSchema>;
