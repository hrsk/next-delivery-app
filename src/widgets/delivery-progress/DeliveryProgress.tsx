import { deliverySteps } from "@/entities/delivery";
import type { DeliveryStep } from "@/entities/delivery";
import clsx from "clsx";
import styles from "./DeliveryProgress.module.scss";

export function DeliveryProgress({
  step,
  compact = false,
}: {
  step: DeliveryStep;
  compact?: boolean;
}) {
  const current = deliverySteps.findIndex(({ id }) => id === step) + 1;
  return (
    <div className={clsx(styles.progress, compact && styles.compact)}>
      <p id="delivery-progress-label">
        Шаг {current} из {deliverySteps.length}
      </p>
      <progress
        aria-labelledby="delivery-progress-label"
        value={current}
        max={deliverySteps.length}
      />
    </div>
  );
}
