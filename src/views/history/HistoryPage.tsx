"use client";

import {
  DeliveryStatusIcon,
  formatAddress,
  useDeliveryOrders,
} from "@/entities/delivery";
import { Button } from "@/shared/ui/button";
import { Header } from "@/widgets/header";
import styles from "./HistoryPage.module.scss";

const statuses = {
  created: { label: "создан" },
  awaitingCourier: { label: "ждём курьера" },
  delivering: { label: "везём заказ" },
  delivered: { label: "доставлен" },
  cancelled: { label: "отменён" },
};

export function HistoryPage() {
  const { orders, hydrated } = useDeliveryOrders();
  return (
    <div className={styles.page}>
      <Header />
      <main className={styles.content}>
        <h1>История отправлений</h1>
        {hydrated ? (
          orders.length === 0 ? (
            <div className={styles.empty}>
              <p>У вас пока нет отправлений.</p>
              <Button as="link" href="/">
                Оформить доставку
              </Button>
            </div>
          ) : (
            <ul className={styles.list} aria-label="Отправления">
              {orders.map((order) => (
                <li className={styles.row} key={order.id}>
                  <span className={`${styles.status} ${styles[order.status]}`}>
                    {statuses[order.status].label}
                    <DeliveryStatusIcon status={order.status} compact />
                  </span>
                  <p className={styles.address}>
                    Россия,{" "}
                    {formatAddress(
                      order.calculation.destination,
                      order.destination,
                    )}
                  </p>
                  <p className={styles.number}>
                    <span className={styles.visuallyHidden}>
                      Номер заказа:{" "}
                    </span>
                    {order.number}
                  </p>
                  <Button
                    as="link"
                    href={`/history/${order.id}`}
                    variant="secondary"
                    size="regular"
                    aria-label={`Подробнее о заказе ${order.number}`}
                  >
                    Подробнее
                  </Button>
                </li>
              ))}
            </ul>
          )
        ) : (
          <p role="status">Загрузка отправлений…</p>
        )}
      </main>
    </div>
  );
}
