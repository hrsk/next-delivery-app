"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/shared/ui/button";
import styles from "./TrackParcel.module.scss";

const schema = z.object({
  orderNumber: z.string().trim().min(1, "Введите номер заказа"),
});
type TrackingValues = z.infer<typeof schema>;

export function TrackParcel() {
  const [message, setMessage] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TrackingValues>({
    resolver: zodResolver(schema),
    defaultValues: { orderNumber: "" },
  });

  return (
    <form
      className={styles.card}
      aria-labelledby="tracking-title"
      noValidate
      onChange={() => setMessage("")}
      onSubmit={handleSubmit(
        () => setMessage("Отслеживание посылок пока недоступно."),
        () => setMessage(""),
      )}
    >
      <h2 id="tracking-title">Отследить посылку</h2>
      <div className={styles.actions}>
        <label className={styles.visuallyHidden} htmlFor="order-number">
          Номер заказа
        </label>
        <input
          id="order-number"
          placeholder="Номер заказа"
          {...register("orderNumber")}
          aria-invalid={Boolean(errors.orderNumber)}
          aria-describedby={
            errors.orderNumber ? "order-number-error" : undefined
          }
        />
        <Button type="submit" className={styles.submit}>
          Найти
        </Button>
      </div>
      {errors.orderNumber && (
        <p className={styles.message} id="order-number-error" role="alert">
          {errors.orderNumber.message}
        </p>
      )}
      <p className={styles.message} role="status">
        {message}
      </p>
    </form>
  );
}
