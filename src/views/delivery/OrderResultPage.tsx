"use client";

import { useDeliveryOrders } from "@/entities/delivery";
import { Button } from "@/shared/ui/button";
import { Header } from "@/widgets/header";
import { DeliverySummary } from "@/widgets/delivery-summary";
import styles from "./OrderResultPage.module.scss";

export function OrderResultPage({
  orderId,
  success = false,
}: {
  orderId: string;
  success?: boolean;
}) {
  const { orders, hydrated } = useDeliveryOrders();
  const order = orders.find(({ id }) => id === orderId);
  return (
    <div className={styles.page}>
      <Header />
      <main className={styles.content}>
        {hydrated ? (
          order ? (
            <>
              {success ? (
                <>
                  <span className={styles.successIcon} aria-hidden="true">
                    <span />
                  </span>
                  <h1>Заявка отправлена</h1>
                  <p>
                    Заявка создана локально. Отправка SMS и оплата пока
                    недоступны.
                  </p>
                </>
              ) : (
                <h1>Отправление № {order.number}</h1>
              )}
              <DeliverySummary order={order} variant="full" />
              <p className={styles.total}>Итого: {order.amount} ₽</p>
              <div className={styles.actions}>
                <Button as="link" href="/history" variant="secondary" fullWidth>
                  {success ? "Статус заявки" : "История отправлений"}
                </Button>
                <Button as="link" href="/" fullWidth>
                  На главную
                </Button>
              </div>
            </>
          ) : (
            <>
              <h1>Заказ не найден</h1>
              <p>В этом браузере нет сохранённого заказа с таким номером.</p>
              <Button as="link" href="/history">
                История отправлений
              </Button>
            </>
          )
        ) : (
          <p role="status">Загрузка заказа…</p>
        )}
      </main>
    </div>
  );
}
