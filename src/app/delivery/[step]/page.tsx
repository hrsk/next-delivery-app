import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { deliverySteps, isDeliveryStep } from "@/entities/delivery";
import { DeliveryPage, DeliveryFlowPage } from "@/views/delivery";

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
  return step === "type" ? <DeliveryPage /> : <DeliveryFlowPage step={step} />;
}
