"use client";

import {
  deliveryServices,
  contactSchema,
  useDeliveryDraft,
} from "@/entities/delivery";
import styles from "./DeliverySummary.module.scss";

export function DeliverySummary({ step }: { step: "recipient" | "sender" }) {
  const { service, recipient, sender } = useDeliveryDraft();
  const selectedService = deliveryServices.find(({ id }) => id === service);
  const contacts = [
    { label: "Получатель", values: recipient },
    ...(step === "sender" ? [{ label: "Отправитель", values: sender }] : []),
  ];

  return (
    <aside className={styles.summary} aria-labelledby="delivery-summary-title">
      <h2 id="delivery-summary-title">Ваш заказ</h2>
      <dl>
        <div>
          <dt>Тип доставки</dt>
          <dd>
            {selectedService?.id === "express"
              ? "Экспресс-доставка"
              : selectedService?.label}
          </dd>
        </div>
        {contacts.map(({ label, values }) => {
          const result = contactSchema.safeParse(values);
          return (
            <div key={label}>
              <dt>{label}</dt>
              <dd>
                {result.success ? (
                  <>
                    {[
                      result.data.lastName,
                      result.data.firstName,
                      result.data.middleName,
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    {step === "sender" ? ", " : <br />}
                    {result.data.phone}
                  </>
                ) : (
                  "Заполните поля"
                )}
              </dd>
            </div>
          );
        })}
      </dl>
    </aside>
  );
}
