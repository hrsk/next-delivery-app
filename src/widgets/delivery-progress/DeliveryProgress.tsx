import { deliverySteps } from "@/entities/delivery";
import type { DeliveryStep } from "@/entities/delivery";
import styles from "./DeliveryProgress.module.scss";

export function DeliveryProgress({ step }: { step: DeliveryStep }) {
  const current = deliverySteps.findIndex(({ id }) => id === step) + 1;
  return (
    <div className={styles.progress}>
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
