"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  contactSchema,
  getDeliveryStepHref,
  useDeliveryDraft,
} from "@/entities/delivery";
import { DeliveryContactForm } from "@/features/create-delivery";
import { Breadcrumbs } from "@/shared/ui/breadcrumbs";
import { Header } from "@/widgets/header";
import { DeliveryProgress } from "@/widgets/delivery-progress";
import { DeliverySummary } from "@/widgets/delivery-summary";
import styles from "./DeliveryContactPage.module.scss";

export function DeliveryContactPage({
  step,
}: {
  step: "recipient" | "sender";
}) {
  const { service, recipient, hydrated } = useDeliveryDraft();
  const router = useRouter();
  const needsRecipient =
    step === "sender" && !contactSchema.safeParse(recipient).success;
  const title = step === "recipient" ? "Получатель" : "Отправитель";

  useEffect(() => {
    if (!hydrated) return;
    if (!service) router.replace(getDeliveryStepHref("type"));
    else if (needsRecipient) router.replace(getDeliveryStepHref("recipient"));
  }, [hydrated, service, needsRecipient, router]);

  return (
    <div className={styles.page}>
      <Header />
      {!hydrated || !service || needsRecipient ? (
        <p role="status">Загрузка данных доставки…</p>
      ) : (
        <main className={styles.body}>
          <div className={styles.content}>
            <Breadcrumbs
              compact
              items={[
                { label: "Тип доставки", href: getDeliveryStepHref("type") },
                ...(step === "sender"
                  ? [
                      {
                        label: "Получатель",
                        href: getDeliveryStepHref("recipient"),
                      },
                    ]
                  : []),
                { label: title, current: true },
              ]}
            />
            <h1>{title}</h1>
            <DeliveryProgress step={step} compact />
            <DeliveryContactForm key={step} step={step} />
          </div>
          <DeliverySummary step={step} />
        </main>
      )}
    </div>
  );
}
