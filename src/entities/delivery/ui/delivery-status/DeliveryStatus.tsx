import clsx from "clsx";
import type { DeliveryOrder } from "../../model/orders";
import { DeliveryStatusIcon } from "./DeliveryStatusIcon";
import styles from "./DeliveryStatus.module.scss";

const statuses = {
  created: { label: "Создан", step: 0 },
  awaitingCourier: { label: "Ждём курьера", step: 1 },
  delivering: { label: "Везём заказ", step: 2 },
  delivered: { label: "Доставлен", step: 3 },
  cancelled: { label: "Отменён", step: 0 },
} as const;

const steps = [
  { label: "Создан", status: "created" },
  { label: "Ждём курьера", status: "awaitingCourier" },
  { label: "Везём заказ", status: "delivering" },
  { label: "Доставлен", status: "delivered" },
] as const;

export function DeliveryStatus({
  status,
}: {
  status: DeliveryOrder["status"];
}) {
  const current = statuses[status];
  const cancelled = status === "cancelled";

  return (
    <section className={styles.status} aria-label="Статус заказа">
      <p className={styles.label}>Статус</p>
      <p className={styles.value} role="status">
        {current.label}
      </p>
      <ol className={styles.progress} aria-label="Этапы доставки">
        {steps.map((step, index) => (
          <li
            key={step.status}
            aria-label={cancelled && index === 0 ? current.label : step.label}
            aria-current={index === current.step ? "step" : undefined}
            className={clsx(
              styles.step,
              !cancelled && index <= current.step && styles.active,
              status === "delivered" && styles.delivered,
              cancelled && index === 0 && styles.cancelled,
            )}
          >
            <span className={styles.circle}>
              <DeliveryStatusIcon
                status={cancelled && index === 0 ? "cancelled" : step.status}
              />
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
