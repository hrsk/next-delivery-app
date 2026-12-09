"use client";

import { useRouter } from "next/navigation";
import { getDeliveryStepHref, useDeliveryDraft } from "@/entities/delivery";
import { Button } from "@/shared/ui/button";
import styles from "./DeliveryForm.module.scss";

export function DeliveryPaymentForm() {
  const { payer, selectPayer } = useDeliveryDraft();
  const router = useRouter();
  return (
    <form
      className={`${styles.form} ${styles.payment}`}
      onSubmit={(event) => {
        event.preventDefault();
        router.push(getDeliveryStepHref("review"));
      }}
    >
      <fieldset className={styles.payers}>
        <legend>Кто оплачивает доставку</legend>
        {(
          [
            { id: "recipient", label: "Получатель" },
            { id: "sender", label: "Отправитель" },
          ] as const
        ).map(({ id, label }) => (
          <label key={id}>
            <input
              type="radio"
              name="payer"
              value={id}
              checked={payer === id}
              onChange={() => selectPayer(id)}
            />
            <span>{label}</span>
          </label>
        ))}
      </fieldset>
      <div className={styles.actions}>
        <Button
          as="link"
          variant="secondary"
          href={getDeliveryStepHref("destination")}
        >
          Назад
        </Button>
        <Button type="submit">Продолжить</Button>
      </div>
    </form>
  );
}
