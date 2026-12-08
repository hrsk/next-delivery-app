import Image from "next/image";
import { CalculateDelivery } from "@/features/calculate-delivery";
import { TrackParcel } from "@/features/track-parcel";
import { Header } from "@/widgets/header";
import styles from "./MainPage.module.scss";

export function MainPage() {
  return (
    <div className={styles.page}>
      <Header />
      <main className={styles.content}>
        <CalculateDelivery />
        <div className={styles.illustration}>
          <Image
            className={styles.courier}
            src="/images/main-page/courier.png"
            alt="Курьер Delivery с посылкой у зелёного фургона"
            width={1024}
            height={905}
            priority
            sizes="(max-width: 768px) 130vw, 775px"
          />
        </div>
        <aside className={styles.banner} aria-labelledby="promotion-title">
          <Image
            className={styles.friend}
            src="/images/main-page/friend.png"
            alt=""
            width={1024}
            height={905}
            sizes="398px"
          />
          <div className={styles.bannerText}>
            <h2 id="promotion-title">Бесплатная доставка</h2>
            <p>за приведенного друга</p>
          </div>
        </aside>
        <TrackParcel />
      </main>
    </div>
  );
}
