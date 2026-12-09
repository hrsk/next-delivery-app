"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import {
  addressSchema,
  contactSchema,
  deliveryServices,
  deliverySteps,
  getDeliveryStepHref,
  orderDetailsSchema,
  useDeliveryDraft,
  useDeliveryOrders,
} from "@/entities/delivery";
import type { DeliveryStep } from "@/entities/delivery";
import {
  DeliveryAddressForm,
  DeliveryContactForm,
  DeliveryPaymentForm,
} from "@/features/create-delivery";
import { Breadcrumbs } from "@/shared/ui/breadcrumbs";
import { Button } from "@/shared/ui/button";
import { Header } from "@/widgets/header";
import { DeliveryProgress } from "@/widgets/delivery-progress";
import { DeliverySummary } from "@/widgets/delivery-summary";
import styles from "./DeliveryFlowPage.module.scss";

export function DeliveryFlowPage({
  step,
}: {
  step: Exclude<DeliveryStep, "type">;
}) {
  const { bfcacheId } = useRouter();
  return <DeliveryFlowContent key={bfcacheId} step={step} />;
}

function DeliveryFlowContent({
  step,
}: {
  step: Exclude<DeliveryStep, "type">;
}) {
  const draft = useDeliveryDraft();
  const { createOrder } = useDeliveryOrders();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const submissionLock = useRef(false);
  const index = deliverySteps.findIndex(({ id }) => id === step);
  const checks = [
    Boolean(draft.service),
    contactSchema.safeParse(draft.recipient).success,
    contactSchema.safeParse(draft.sender).success,
    addressSchema.safeParse(draft.pickup).success,
    addressSchema.safeParse(draft.destination).success,
  ];
  const missingIndex = checks.findIndex(
    (valid, checkIndex) => checkIndex < index && !valid,
  );
  const missingStep =
    missingIndex === -1 ? undefined : deliverySteps[missingIndex].id;

  useEffect(() => {
    if (draft.hydrated && missingStep && !submitting)
      router.replace(getDeliveryStepHref(missingStep));
  }, [draft.hydrated, missingStep, router, submitting]);

  function submitOrder() {
    if (submissionLock.current) return;
    const result = orderDetailsSchema.safeParse(draft);
    if (!result.success) {
      setError("Проверьте данные на предыдущих шагах.");
      return;
    }
    submissionLock.current = true;
    setSubmitting(true);
    setError("");
    try {
      const order = createOrder(result.data);
      draft.resetDraft();
      router.replace(`/delivery/success/${order.id}`);
    } catch {
      submissionLock.current = false;
      setSubmitting(false);
      setError(
        "Не удалось сохранить заявку. Проверьте доступность хранилища браузера и попробуйте ещё раз.",
      );
    }
  }

  const title = deliverySteps[index].label;
  const service = deliveryServices.find(({ id }) => id === draft.service);
  return (
    <div className={styles.page}>
      <Header />
      {!draft.hydrated || (missingStep && !submitting) ? (
        <p role="status">Загрузка данных доставки…</p>
      ) : submitting ? (
        <p role="status">Сохраняем заявку…</p>
      ) : (
        <main
          className={clsx(
            styles.body,
            step === "review" && styles.review,
            step === "payment" && styles.payment,
          )}
        >
          <div className={styles.content}>
            <Breadcrumbs
              compact
              items={deliverySteps.slice(0, index + 1).map(({ id, label }) => ({
                label,
                ...(id === step
                  ? { current: true }
                  : { href: getDeliveryStepHref(id) }),
              }))}
            />
            <h1>{title}</h1>
            <DeliveryProgress step={step} compact />
            {(step === "recipient" || step === "sender") && (
              <DeliveryContactForm key={step} step={step} />
            )}
            {(step === "pickup" || step === "destination") && (
              <DeliveryAddressForm key={step} step={step} />
            )}
            {step === "payment" && <DeliveryPaymentForm />}
            {step === "review" && (
              <>
                <DeliverySummary step={step} variant="full" />
                <p className={styles.total}>Итого: {service?.price} ₽</p>
                <Button
                  as="link"
                  href={getDeliveryStepHref("type")}
                  variant="secondary"
                  fullWidth
                >
                  Редактировать данные
                </Button>
                {error && (
                  <p role="alert" className={styles.error}>
                    {error}
                  </p>
                )}
                <div className={styles.actions}>
                  <Button
                    as="link"
                    href={getDeliveryStepHref("payment")}
                    variant="secondary"
                  >
                    Назад
                  </Button>
                  <Button onClick={submitOrder}>Продолжить</Button>
                </div>
              </>
            )}
          </div>
          {step !== "review" && <DeliverySummary step={step} />}
        </main>
      )}
    </div>
  );
}
