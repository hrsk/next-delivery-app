"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  addressSchema,
  getDeliveryStepHref,
  useDeliveryDraft,
} from "@/entities/delivery";
import type { AddressValues } from "@/entities/delivery";
import { Button } from "@/shared/ui/button";
import styles from "./DeliveryForm.module.scss";

const fields = [
  { name: "street", label: "Улица", maxLength: 150 },
  { name: "house", label: "Дом", maxLength: 30 },
  { name: "apartment", label: "Квартира", maxLength: 30 },
  { name: "note", label: "Заметка для курьера", maxLength: 500 },
] as const;

export function DeliveryAddressForm({
  step,
}: {
  step: "pickup" | "destination";
}) {
  const draft = useDeliveryDraft();
  const router = useRouter();
  const [showHelp, setShowHelp] = useState(false);
  const helpButton = useRef<HTMLButtonElement>(null);
  const {
    register,
    getValues,
    handleSubmit,
    formState: { errors },
  } = useForm<AddressValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: draft[step],
  });
  function closeHelp() {
    setShowHelp(false);
    helpButton.current?.focus();
  }
  return (
    <form
      className={styles.form}
      aria-label={step === "pickup" ? "Адрес забора" : "Адрес доставки"}
      noValidate
      onSubmit={handleSubmit((values) => {
        draft.updateAddress(step, values);
        router.push(
          getDeliveryStepHref(step === "pickup" ? "destination" : "payment"),
        );
      })}
    >
      <div className={styles.fields}>
        {fields.map(({ name, label, maxLength }) => (
          <div className={styles.field} key={name}>
            <label htmlFor={`${step}-${name}`}>{label}</label>
            <input
              id={`${step}-${name}`}
              maxLength={maxLength}
              autoComplete={
                name === "street" ? `section-${step} address-line1` : "off"
              }
              aria-invalid={Boolean(errors[name])}
              aria-describedby={
                errors[name] ? `${step}-${name}-error` : undefined
              }
              {...register(name, {
                onChange: () => draft.updateAddress(step, getValues()),
              })}
            />
            {errors[name] && (
              <p
                className={styles.error}
                role="alert"
                id={`${step}-${name}-error`}
              >
                {errors[name].message}
              </p>
            )}
          </div>
        ))}
      </div>
      {step === "destination" && (
        <div className={styles.contactless}>
          <label>
            <input
              type="checkbox"
              {...register("leaveAtDoor", {
                onChange: () => draft.updateAddress(step, getValues()),
              })}
            />
            Оставить заказ у двери
          </label>
          <div
            className={styles.helpWrapper}
            onKeyDown={(event) => {
              if (event.key === "Escape" && showHelp) {
                event.stopPropagation();
                closeHelp();
              }
            }}
          >
            <button
              type="button"
              className={styles.helpButton}
              ref={helpButton}
              aria-label="О бесконтактной доставке"
              aria-expanded={showHelp}
              aria-controls="contactless-help"
              onClick={() => setShowHelp(!showHelp)}
            >
              ?
            </button>
            {showHelp && (
              <div
                className={styles.help}
                id="contactless-help"
                role="region"
                aria-label="Бесконтактная доставка"
              >
                <div className={styles.helpTitle}>
                  <strong>Бесконтактная доставка</strong>
                  <button
                    type="button"
                    aria-label="Закрыть подсказку"
                    onClick={closeHelp}
                  >
                    ×
                  </button>
                </div>
                <p>
                  Курьер привозит заказ, оставляет его у двери и уходит, а вам
                  приходит уведомление на телефон о том, что заказ доставлен
                </p>
              </div>
            )}
          </div>
        </div>
      )}
      <div className={styles.actions}>
        <Button
          as="link"
          href={getDeliveryStepHref(step === "pickup" ? "sender" : "pickup")}
          variant="secondary"
        >
          Назад
        </Button>
        <Button type="submit">Продолжить</Button>
      </div>
    </form>
  );
}
