"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  getDeliveryStepHref,
  contactSchema,
  useDeliveryDraft,
} from "@/entities/delivery";
import type { ContactValues } from "@/entities/delivery";
import { Button } from "@/shared/ui/button";
import styles from "./DeliveryContactForm.module.scss";

const fields = [
  {
    name: "lastName",
    label: "Фамилия",
    placeholder: "Иванов",
    autoComplete: "family-name",
  },
  {
    name: "firstName",
    label: "Имя",
    placeholder: "Иван",
    autoComplete: "given-name",
  },
  {
    name: "middleName",
    label: "Отчество",
    placeholder: "Иванович",
    autoComplete: "additional-name",
  },
  { name: "phone", label: "Телефон", placeholder: "+7", autoComplete: "tel" },
] as const;

export function DeliveryContactForm({
  step,
}: {
  step: "recipient" | "sender";
}) {
  const { recipient, sender, updateRecipient, updateSender } =
    useDeliveryDraft();
  const contact = step === "recipient" ? recipient : sender;
  const updateContact = step === "recipient" ? updateRecipient : updateSender;
  const router = useRouter();
  const [saved, setSaved] = useState(false);
  const {
    register,
    getValues,
    handleSubmit,
    formState: { errors },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: contact,
  });

  return (
    <form
      className={styles.form}
      aria-label={
        step === "recipient" ? "Данные получателя" : "Данные отправителя"
      }
      noValidate
      onSubmit={handleSubmit((values) => {
        updateContact(values);
        if (step === "recipient") {
          router.push(getDeliveryStepHref("sender"));
        } else {
          setSaved(true);
        }
      })}
    >
      <div className={styles.fields}>
        {fields.map(({ name, label, placeholder, autoComplete }) => (
          <div className={styles.field} key={name}>
            <label htmlFor={`${step}-${name}`}>{label}</label>
            <input
              id={`${step}-${name}`}
              type={name === "phone" ? "tel" : "text"}
              placeholder={placeholder}
              autoComplete={`section-${step} ${autoComplete}`}
              maxLength={name === "phone" ? 30 : 100}
              aria-invalid={Boolean(errors[name])}
              aria-describedby={
                errors[name] ? `${step}-${name}-error` : undefined
              }
              {...register(name, {
                onChange: () => {
                  updateContact(getValues());
                  setSaved(false);
                },
              })}
            />
            {errors[name] && (
              <p
                className={styles.error}
                id={`${step}-${name}-error`}
                role="alert"
              >
                {errors[name].message}
              </p>
            )}
          </div>
        ))}
      </div>
      <div className={styles.actions}>
        <Button
          as="link"
          href={getDeliveryStepHref(
            step === "recipient" ? "type" : "recipient",
          )}
          variant="secondary"
        >
          Назад
        </Button>
        <Button type="submit">Продолжить</Button>
      </div>
      {saved && (
        <p className={styles.status} role="status">
          Данные отправителя сохранены. Шаг «Откуда забрать» пока недоступен.
        </p>
      )}
    </form>
  );
}
