import { Breadcrumbs } from "@/shared/ui/breadcrumbs";
import { Header } from "@/widgets/header";
import { DeliveryProgress } from "@/widgets/delivery-progress";
import { SelectDeliveryType } from "@/features/create-delivery";
import styles from "./DeliveryPage.module.scss";

export function DeliveryPage() {
  return (
    <div className={styles.page}>
      <Header />
      <main className={styles.content}>
        <Breadcrumbs items={[{ label: "Тип доставки", current: true }]} />
        <h1>Тип доставки</h1>
        <DeliveryProgress step="type" />
        <div className={styles.options}>
          <SelectDeliveryType />
        </div>
        <aside
          className={styles.banner}
          aria-labelledby="delivery-promotion-title"
        >
          <h2 id="delivery-promotion-title">1+1=3</h2>
          <p>3-я доставка в подарок!</p>
        </aside>
      </main>
    </div>
  );
}
