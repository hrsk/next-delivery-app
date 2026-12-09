import { Suspense } from "react";
import type { Metadata } from "next";
import { OrderResultPage } from "@/views/delivery";

export const metadata: Metadata = { title: "Заявка отправлена — Delivery" };

export default function SuccessRoute({
  params,
}: PageProps<"/delivery/success/[orderId]">) {
  return (
    <Suspense fallback={<p role="status">Загрузка заказа…</p>}>
      <OrderRoute params={params} />
    </Suspense>
  );
}

async function OrderRoute({
  params,
}: Pick<PageProps<"/delivery/success/[orderId]">, "params">) {
  const { orderId } = await params;
  return <OrderResultPage orderId={orderId} success />;
}
