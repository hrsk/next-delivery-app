import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

function expressOption(page: Page) {
  return page.getByRole("radio", { name: /Экспресс-доставка до двери/ });
}
function standardOption(page: Page) {
  return page.getByRole("radio", { name: /Обычная доставка/ });
}

test("opens the first step from the home form and restores its calculation on return", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByLabel("Город отправки", { exact: true })
    .selectOption("Томск");
  await page
    .getByLabel("Город назначения", { exact: true })
    .selectOption("Новосибирск");
  await page
    .getByRole("button", { name: "Размер посылки", exact: true })
    .click();
  await page
    .getByRole("radio", { name: "Короб XS 17х12х9 см", exact: true })
    .click();
  await page.getByRole("button", { name: "Рассчитать", exact: true }).click();
  await expect(page).toHaveURL("/delivery/type");
  await expect(
    page.getByRole("heading", { name: "Тип доставки", exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("progressbar")).toHaveAttribute("max", "7");
  await expect(page.getByRole("progressbar")).toHaveAttribute("value", "1");
  await expect(page.getByText("Шаг 1 из 7", { exact: true })).toBeVisible();
  const crumbs = page.getByRole("navigation", { name: "Хлебные крошки" });
  await expect(crumbs.locator('[aria-current="step"]')).toHaveText(
    "Тип доставки",
  );
  await crumbs.getByRole("link", { name: "Главная", exact: true }).click();
  await expect(page.getByLabel("Город отправки", { exact: true })).toHaveValue(
    "Томск",
  );
  await expect(
    page.getByLabel("Город назначения", { exact: true }),
  ).toHaveValue("Новосибирск");
  await expect(
    page.getByRole("button", { name: "Размер посылки", exact: true }),
  ).toHaveText("Короб XS");
});

test("keeps the selected tariff on the first step and restores it after reload", async ({
  page,
}) => {
  await page.goto("/delivery/type");
  await expect(expressOption(page)).toBeEnabled();
  await expect(expressOption(page)).not.toBeChecked();
  await page.getByText("Экспресс-доставка до двери", { exact: true }).click();
  await expect(expressOption(page)).toBeChecked();
  await expect(page).toHaveURL("/delivery/type");
  await page.reload();
  await expect(expressOption(page)).toBeChecked();
  await page.getByText("Обычная доставка", { exact: true }).click();
  await expect(standardOption(page)).toBeChecked();
  await expect(expressOption(page)).not.toBeChecked();
  await page.reload();
  await expect(standardOption(page)).toBeChecked();
  await expect(page.getByText("780 ₽", { exact: true })).toBeVisible();
  await expect(page.getByText("325 ₽", { exact: true })).toBeVisible();
});

test("resets the tariff when the calculation changes", async ({ page }) => {
  await page.goto("/delivery/type");
  await page.getByText("Обычная доставка", { exact: true }).click();
  await page
    .getByRole("navigation", { name: "Хлебные крошки" })
    .getByRole("link", { name: "Главная", exact: true })
    .click();
  await page
    .getByLabel("Город отправки", { exact: true })
    .selectOption("Томск");
  await page.getByRole("button", { name: "Рассчитать", exact: true }).click();
  await expect(page).toHaveURL("/delivery/type");
  await expect(expressOption(page)).not.toBeChecked();
  await expect(standardOption(page)).not.toBeChecked();
});

test("supports selecting a tariff with the keyboard", async ({ page }) => {
  await page.goto("/delivery/type");
  await expect(expressOption(page)).toBeEnabled();
  await expressOption(page).focus();
  await page.keyboard.press("Space");
  await expect(expressOption(page)).toBeChecked();
  await page.keyboard.press("ArrowDown");
  await expect(standardOption(page)).toBeChecked();
  await expect(page).toHaveURL("/delivery/type");
});

test("redirects the delivery index and unavailable later steps to the first step", async ({
  page,
}) => {
  for (const route of [
    "/delivery",
    "/delivery/recipient",
    "/delivery/sender",
    "/delivery/pickup",
    "/delivery/destination",
    "/delivery/payment",
    "/delivery/review",
  ]) {
    await page.goto(route);
    await expect(page).toHaveURL("/delivery/type");
    await expect(
      page.getByRole("heading", { name: "Тип доставки", exact: true }),
    ).toBeVisible();
  }
});

test("shows 404 for an unknown delivery step", async ({ page }) => {
  await page.goto("/delivery/unknown");
  await expect(
    page.getByRole("heading", {
      name: "404 — Страница не найдена",
      exact: true,
    }),
  ).toBeVisible();
});

test("recovers from an invalid saved draft without browser errors", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() =>
    sessionStorage.setItem(
      "delivery-draft",
      JSON.stringify({
        version: 1,
        state: { calculation: { origin: "unknown" }, service: "unknown" },
      }),
    ),
  );
  await page.goto("/delivery/type");
  await expect(expressOption(page)).toBeEnabled();
  await page.getByText("Обычная доставка", { exact: true }).click();
  await expect(standardOption(page)).toBeChecked();
  expect(errors).toEqual([]);
});

test("fits the screen and loads the page assets", async ({ page }) => {
  await page.goto("/delivery/type");
  await expect(expressOption(page)).toBeEnabled();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await expect(
    page.getByRole("complementary", { name: "1+1=3" }),
  ).toBeVisible();
  await page.locator("img").evaluateAll(async (images) => {
    await Promise.all(
      images.map((image) => {
        if (!(image instanceof HTMLImageElement))
          throw new Error("Expected an image");
        return image.decode();
      }),
    );
  });
  expect(
    await page
      .locator("img")
      .evaluateAll((images) =>
        images.every(
          (image) =>
            image instanceof HTMLImageElement && image.naturalWidth > 0,
        ),
      ),
  ).toBe(true);
  await page.screenshot({
    path: test.info().outputPath("delivery-type.png"),
    fullPage: true,
  });
});
