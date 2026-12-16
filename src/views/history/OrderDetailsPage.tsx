"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  AuthorizationRequiredError,
  DeliveryStatus,
  formatAddress,
  useDeliveryOrders,
  useOrderCancellation,
} from "@/entities/delivery";
import { Button } from "@/shared/ui/button";
import { Header } from "@/widgets/header";
import styles from "./OrderDetailsPage.module.scss";

export function OrderDetailsPage({ orderId }: { orderId: string }) {
  const { orders, hydrated, cancelOrder } = useDeliveryOrders();
  const dialog = useRef<HTMLDialogElement>(null);
  const keepOrderButton = useRef<HTMLButtonElement>(null);
  const [error, setError] = useState("");
  const order = orders.find(({ id }) => id === orderId);
  const { mutateAsync, isPending } = useOrderCancellation();
  const submitting = useRef(false);

  async function confirmCancellation() {
    if (!order || order.status !== "created" || submitting.current) return;
    submitting.current = true;
    setError("");
    try {
      await mutateAsync({ orderId: order.serverId ?? order.id });
      try {
        cancelOrder(orderId);
      } catch {
        setError(
          "Заказ отменён на сервере, но история в браузере не сохранена.",
        );
      }
      dialog.current?.close();
    } catch (error) {
      setError(
        error instanceof AuthorizationRequiredError
          ? "Для отмены заказа необходимо войти в аккаунт."
          : "Не удалось отменить заказ. Попробуйте ещё раз.",
      );
    } finally {
      submitting.current = false;
    }
  }

  return (
    <div className={styles.page}>
      <Header />
      <main className={styles.content}>
        {hydrated ? (
          order ? (
            <>
              <div className={styles.heading}>
                <Link
                  href="/history"
                  className={styles.back}
                  aria-label="Назад к истории отправлений"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <path d="m15 6-6 6 6 6" />
                  </svg>
                </Link>
                <h1>Заказ №{order.number}</h1>
              </div>
              <DeliveryStatus status={order.status} />
              <dl className={styles.details}>
                <div>
                  <dt>Адрес доставки</dt>
                  <dd>
                    Россия,{" "}
                    {formatAddress(
                      order.calculation.destination,
                      order.destination,
                    )}
                  </dd>
                </div>
                <div>
                  <dt>Кто оплачивает доставку</dt>
                  <dd>
                    {order.payer === "recipient" ? "Получатель" : "Отправитель"}
                  </dd>
                </div>
                <div>
                  <dt>Получатель</dt>
                  <dd>
                    {[
                      order.recipient.lastName,
                      order.recipient.firstName,
                      order.recipient.middleName,
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    , {order.recipient.phone}
                  </dd>
                </div>
                <div>
                  <dt>Тип доставки</dt>
                  <dd>
                    {order.service === "express"
                      ? "Экспресс-доставка"
                      : "Обычная доставка"}
                  </dd>
                </div>
              </dl>
              {order.status === "created" && (
                <Button
                  className={styles.cancel}
                  onClick={() => {
                    setError("");
                    dialog.current?.showModal();
                    keepOrderButton.current?.focus();
                  }}
                >
                  Отменить заказ
                </Button>
              )}
              {order.status === "cancelled" && error && (
                <p role="alert" className={styles.error}>
                  {error}
                </p>
              )}
              <dialog
                ref={dialog}
                onCancel={(event) => {
                  if (isPending) event.preventDefault();
                }}
                className={styles.dialog}
                aria-labelledby="cancel-order-title"
              >
                <button
                  type="button"
                  className={styles.close}
                  disabled={isPending}
                  aria-label="Закрыть окно"
                  onClick={() => dialog.current?.close()}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    aria-hidden="true"
                  >
                    <path d="m6 6 12 12 M18 6 6 18" />
                  </svg>
                </button>
                <span className={styles.question} aria-hidden="true">
                  ?
                </span>
                <h2 id="cancel-order-title">
                  Вы уверены, что хотите отменить заказ?
                </h2>
                {error && (
                  <p role="alert" className={styles.error}>
                    {error}
                  </p>
                )}
                <div className={styles.dialogActions}>
                  <Button
                    variant="secondary"
                    fullWidth
                    disabled={isPending}
                    onClick={confirmCancellation}
                  >
                    {isPending ? "Отменяем…" : "Отменить"}
                  </Button>
                  <Button
                    fullWidth
                    disabled={isPending}
                    ref={keepOrderButton}
                    onClick={() => dialog.current?.close()}
                  >
                    Не отменять
                  </Button>
                </div>
              </dialog>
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
