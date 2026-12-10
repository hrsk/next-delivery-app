import { Suspense } from "react";
import type { Metadata } from "next";
import { OrderDetailsPage } from "@/views/history";

export const metadata: Metadata = { title: "Детали заказа — Delivery" };

export default function HistoryOrderRoute({
  params,
}: PageProps<"/history/[orderId]">) {
  return (
    <Suspense fallback={<p role="status">Загрузка заказа…</p>}>
      <OrderRoute params={params} />
    </Suspense>
  );
}

async function OrderRoute({
  params,
}: Pick<PageProps<"/history/[orderId]">, "params">) {
  const { orderId } = await params;
  return <OrderDetailsPage orderId={orderId} />;
}
