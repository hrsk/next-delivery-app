import type { Metadata } from "next";
import { Nunito } from "next/font/google";
import { DeliveryDraftProvider } from "@/entities/delivery";
import "./globals.css";

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin", "cyrillic"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Delivery App",
  description: "Расчёт доставки и отслеживание посылок Delivery",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru" className={nunito.variable}>
      <body>
        <DeliveryDraftProvider>{children}</DeliveryDraftProvider>
      </body>
    </html>
  );
}
