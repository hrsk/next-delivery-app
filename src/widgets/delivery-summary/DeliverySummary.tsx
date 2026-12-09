"use client";

import clsx from "clsx";
import {
  addressSchema,
  contactSchema,
  deliveryServices,
  deliverySteps,
  formatAddress,
  useDeliveryDraft,
} from "@/entities/delivery";
import type { DeliveryOrder, DeliveryStep } from "@/entities/delivery";
import styles from "./DeliverySummary.module.scss";

export function DeliverySummary({
  step = "review",
  order,
  variant = "sidebar",
}: {
  step?: DeliveryStep;
  order?: DeliveryOrder;
  variant?: "sidebar" | "full";
}) {
  const draft = useDeliveryDraft();
  const values = order ?? draft;
  const index = deliverySteps.findIndex(({ id }) => id === step);
  const service = deliveryServices.find(({ id }) => id === values.service);
  const contacts = [
    { label: "Получатель", values: values.recipient },
    ...(index >= 2 ? [{ label: "Отправитель", values: values.sender }] : []),
  ];
  const addresses = [
    ...(index >= 3
      ? [
          {
            label: "Откуда забрать",
            city: values.calculation.origin,
            values: values.pickup,
          },
        ]
      : []),
    ...(index >= 4
      ? [
          {
            label: "Куда доставить",
            city: values.calculation.destination,
            values: values.destination,
          },
        ]
      : []),
  ];
  const Container = variant === "sidebar" ? "aside" : "section";
  return (
    <Container
      className={clsx(styles.summary, variant === "full" && styles.full)}
      aria-labelledby="delivery-summary-title"
    >
      <h2 id="delivery-summary-title">Ваш заказ</h2>
      {order && (
        <div className={styles.orderNumber}>
          <span>Номер заказа</span>
          <p>{order.number}</p>
        </div>
      )}
      <dl>
        <div>
          <dt>Тип доставки</dt>
          <dd>
            {service?.id === "express" ? "Экспресс-доставка" : service?.label}
          </dd>
        </div>
        {contacts.map(({ label, values: contact }) => {
          const result = contactSchema.safeParse(contact);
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
                    {step === "recipient" ? <br /> : ", "}
                    {result.data.phone}
                  </>
                ) : (
                  "Заполните поля"
                )}
              </dd>
            </div>
          );
        })}
        {addresses.map(({ label, city, values: address }) => {
          const result = addressSchema.safeParse(address);
          return (
            <div key={label}>
              <dt>{label}</dt>
              <dd>
                {result.success ? (
                  <>
                    {formatAddress(city, result.data)}
                    {result.data.note && (
                      <small className={styles.detail}>
                        Заметка: {result.data.note}
                      </small>
                    )}
                    {label === "Куда доставить" && result.data.leaveAtDoor && (
                      <small className={styles.detail}>
                        Оставить заказ у двери
                      </small>
                    )}
                  </>
                ) : (
                  "Заполните поля"
                )}
              </dd>
            </div>
          );
        })}
        {index >= 5 && (
          <div>
            <dt>Кто оплачивает доставку</dt>
            <dd>
              {values.payer === "recipient" ? "Получатель" : "Отправитель"}
            </dd>
          </div>
        )}
      </dl>
    </Container>
  );
}
