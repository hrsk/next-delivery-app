"use client";

import Image from "next/image";
import { Button } from "@/shared/ui/button";
import {
  deliveryServices,
  getDeliveryStepHref,
  useDeliveryDraft,
} from "@/entities/delivery";
import styles from "./SelectDeliveryType.module.scss";

export function SelectDeliveryType() {
  const { service, selectService, hydrated } = useDeliveryDraft();
  return (
    <>
      <fieldset className={styles.services} disabled={!hydrated}>
        <legend className={styles.visuallyHidden}>Тип доставки</legend>
        {deliveryServices.map((option) => (
          <label className={styles.card} key={option.id}>
            <input
              type="radio"
              name="delivery-service"
              value={option.id}
              checked={service === option.id}
              onChange={() => selectService(option.id)}
            />
            <span className={styles.icon}>
              <Image
                src={`/icons/delivery/${option.icon}.svg`}
                alt=""
                width={24}
                height={24}
              />
            </span>
            <span className={styles.details}>
              <span className={styles.label}>{option.label}</span>
              <span className={styles.price}>{option.price} ₽</span>
              <span className={styles.duration}>{option.duration}</span>
            </span>
            <Image
              className={styles.chevron}
              src="/icons/delivery/chevron-right.svg"
              alt=""
              width={20}
              height={20}
            />
          </label>
        ))}
      </fieldset>
      <Button
        as="link"
        href={getDeliveryStepHref("recipient")}
        disabled={!hydrated || !service}
        fullWidth
        className={styles.continueButton}
      >
        Продолжить
      </Button>
    </>
  );
}
