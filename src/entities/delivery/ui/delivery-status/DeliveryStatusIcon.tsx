import Image from "next/image";
import clsx from "clsx";
import type { DeliveryOrder } from "../../model/orders";
import styles from "./DeliveryStatusIcon.module.scss";

const icons = {
  created: "order_created.svg",
  awaitingCourier: "waiting_for_a_courier.svg",
  delivering: "delivering_the_order.svg",
  delivered: "delivered.svg",
  cancelled: "order-cancelled.svg",
};

export function DeliveryStatusIcon({
  status,
  compact = false,
}: {
  status: DeliveryOrder["status"];
  compact?: boolean;
}) {
  const historyCancellation = compact && status === "cancelled";
  const size = historyCancellation ? 16 : 32;

  return (
    <span
      className={clsx(
        styles.icon,
        compact && styles.compact,
        historyCancellation && styles.historyCancellation,
      )}
      aria-hidden="true"
    >
      <Image
        src={`/icons/delivery-statuses/${historyCancellation ? "order-cancelled-history.svg" : icons[status]}`}
        alt=""
        width={size}
        height={size}
      />
    </span>
  );
}
