import { redirect } from "next/navigation";
import { getDeliveryStepHref } from "@/entities/delivery";

export default function DeliveryIndexPage() {
  redirect(getDeliveryStepHref("type"));
}
