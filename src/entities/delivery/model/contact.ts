import { z } from "zod";

const nameSchema = z
  .string()
  .trim()
  .min(1, "Заполните поле")
  .max(100, "Не более 100 символов")
  .regex(
    /^[\p{L}\p{M} '\u2019-]+$/u,
    "Используйте буквы, пробел, дефис или апостроф",
  );

// Drafts may be incomplete while the user is typing.
export const contactDraftSchema = z.object({
  lastName: z.string().max(100),
  firstName: z.string().max(100),
  middleName: z.string().max(100),
  phone: z.string().max(30),
});

export const contactSchema = contactDraftSchema.extend({
  lastName: nameSchema,
  firstName: nameSchema,
  middleName: z.union([nameSchema, z.string().trim().length(0)], {
    error: "Используйте буквы, пробел, дефис или апостроф",
  }),
  phone: z
    .string()
    .trim()
    .refine(
      (value) =>
        /^[+\d\s()-]+$/.test(value) &&
        /^[78]\d{10}$/.test(value.replaceAll(/\D/g, "")),
      "Введите телефон в формате +7 (999) 123-45-67",
    ),
});

export type ContactValues = z.infer<typeof contactDraftSchema>;

export const defaultContact: ContactValues = {
  lastName: "",
  firstName: "",
  middleName: "",
  phone: "",
};
