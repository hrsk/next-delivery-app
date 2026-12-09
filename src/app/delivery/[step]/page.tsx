import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import {
  deliverySteps,
  getDeliveryStepHref,
  isDeliveryStep,
} from "@/entities/delivery";
import { DeliveryPage, DeliveryContactPage } from "@/views/delivery";

export const metadata: Metadata = { title: "Оформление доставки — Delivery" };

// Next.js requires this exact export name.
// eslint-disable-next-line unicorn/prevent-abbreviations
export function generateStaticParams() {
  return deliverySteps.map(({ id }) => ({ step: id }));
}

export default async function DeliveryRoute({
  params,
}: PageProps<"/delivery/[step]">) {
  const { step } = await params;
  if (!isDeliveryStep(step)) notFound();
  if (step === "recipient" || step === "sender")
    return <DeliveryContactPage step={step} />;
  // Later steps cannot be opened yet.
  if (step !== "type") redirect(getDeliveryStepHref("type"));
  return <DeliveryPage />;
}
