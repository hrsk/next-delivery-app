export const deliverySteps = [
  { id: "type", label: "Тип доставки" },
  { id: "recipient", label: "Получатель" },
  { id: "sender", label: "Отправитель" },
  { id: "pickup", label: "Откуда забрать" },
  { id: "destination", label: "Куда доставить" },
  { id: "payment", label: "Оплата доставки" },
  { id: "review", label: "Проверка данных" },
] as const;

export type DeliveryStep = (typeof deliverySteps)[number]["id"];

export function isDeliveryStep(value: string): value is DeliveryStep {
  return deliverySteps.some(({ id }) => id === value);
}

export function getDeliveryStepHref(step: DeliveryStep) {
  return `/delivery/${step}` as const;
}
