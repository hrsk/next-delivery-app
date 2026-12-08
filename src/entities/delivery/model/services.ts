// Demonstration tariffs from the supplied design, not an API quote.
export const deliveryServices = [
  {
    id: "express",
    label: "Экспресс-доставка до двери",
    price: 780,
    duration: "1 рабочий день",
    icon: "plane",
  },
  {
    id: "standard",
    label: "Обычная доставка",
    price: 325,
    duration: "5 рабочих дней",
    icon: "bus-front",
  },
] as const;

export type DeliveryService = (typeof deliveryServices)[number]["id"];
