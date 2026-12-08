import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

const presets = [
  ["Конверт", "42х36х5 см"],
  ["Короб XS", "17х12х9 см"],
  ["Короб S", "23х9х10 см"],
  ["Короб М", "33х25х15 см"],
  ["Короб L", "32х25х38 см"],
  ["Короб XL", "60х35х30 см"],
];
const invalidMessage =
  "Укажите положительные длину, ширину, высоту и вес посылки.";

function sizeTrigger(page: Page) {
  return page.getByRole("button", { name: "Размер посылки", exact: true });
}

function sizeDialog(page: Page) {
  return page.getByRole("dialog", { name: "Размер посылки", exact: true });
}

async function fillExactDimensions(page: Page) {
  for (const [label, value] of [
    ["Длина", "42"],
    ["Ширина", "36"],
    ["Высота", "5"],
    ["Вес", "1,5"],
  ]) {
    await page.getByLabel(label, { exact: true }).fill(value);
  }
}

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(sizeTrigger(page)).toHaveText("Конверт");
});

test("opens the preset list and toggles it closed", async ({ page }) => {
  await expect(sizeTrigger(page)).toHaveAttribute("aria-expanded", "false");
  await sizeTrigger(page).click();
  await expect(sizeTrigger(page)).toHaveAttribute("aria-expanded", "true");
  await expect(
    page.getByRole("tab", { name: "Примерные", exact: true }),
  ).toHaveAttribute("aria-selected", "true");
  await expect(sizeDialog(page).getByRole("radio")).toHaveCount(6);
  for (const [name, dimensions] of presets) {
    await expect(
      sizeDialog(page).getByRole("radio", {
        name: `${name} ${dimensions}`,
        exact: true,
      }),
    ).toBeAttached();
  }
  await sizeTrigger(page).click();
  await expect(sizeDialog(page)).not.toBeVisible();
});

test("selects every preset and restores the checked option on reopening", async ({
  page,
}) => {
  for (const [name, dimensions] of presets) {
    await sizeTrigger(page).click();
    await sizeDialog(page)
      .getByRole("radio", { name: `${name} ${dimensions}`, exact: true })
      .click();
    await expect(sizeDialog(page)).not.toBeVisible();
    await expect(sizeTrigger(page)).toHaveText(name);
    await expect(sizeTrigger(page)).toBeFocused();
    await sizeTrigger(page).click();
    await expect(
      sizeDialog(page).getByRole("radio", {
        name: `${name} ${dimensions}`,
        exact: true,
      }),
    ).toBeChecked();
    await page.keyboard.press("Escape");
  }
});

test("preserves dimensions and preset selection when switching modes", async ({
  page,
}) => {
  await sizeTrigger(page).click();
  await page.getByRole("tab", { name: "Точные", exact: true }).click();
  await fillExactDimensions(page);
  await page.getByRole("tab", { name: "Примерные", exact: true }).click();
  await page
    .getByRole("radio", { name: "Короб XL 60х35х30 см", exact: true })
    .click();
  await expect(sizeTrigger(page)).toHaveText("Короб XL");
  await sizeTrigger(page).click();
  await page.getByRole("tab", { name: "Точные", exact: true }).click();
  await expect(page.getByLabel("Длина", { exact: true })).toHaveValue("42");
  await expect(page.getByLabel("Вес", { exact: true })).toHaveValue("1,5");
  await page.getByLabel("Вес", { exact: true }).press("Enter");
  await expect(sizeDialog(page)).not.toBeVisible();
  await expect(sizeTrigger(page)).toHaveText("42 × 36 × 5 см, 1,5 кг");
  // Enter confirms the dimensions without submitting the calculation form.
  await expect(
    page
      .getByRole("form", { name: "Рассчитать доставку" })
      .getByRole("status", { includeHidden: true }),
  ).toBeEmpty();
});

test("rejects missing, zero, negative and nonnumeric dimensions, then accepts decimals", async ({
  page,
}) => {
  await sizeTrigger(page).click();
  await page.getByRole("tab", { name: "Точные", exact: true }).click();
  await fillExactDimensions(page);
  for (const invalid of ["", "0", "-1", "abc"]) {
    await page.getByLabel("Длина", { exact: true }).fill(invalid);
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "Рассчитать", exact: true }).click();
    await expect(
      page
        .getByRole("form", { name: "Рассчитать доставку" })
        .getByRole("alert"),
    ).toHaveText(invalidMessage);
    await expect(sizeTrigger(page)).toBeFocused();
    await sizeTrigger(page).click();
  }
  await page.getByLabel("Длина", { exact: true }).fill("42.5");
  await page.getByLabel("Вес", { exact: true }).press("Enter");
  await page.getByRole("button", { name: "Рассчитать", exact: true }).click();
  await expect(
    page.getByRole("form", { name: "Рассчитать доставку" }).getByRole("alert"),
  ).toHaveCount(0);
  await expect(
    page.getByRole("form", { name: "Рассчитать доставку" }).getByRole("status"),
  ).toHaveText("Расчёт доставки пока недоступен.");
});

test("validates weight as well as parcel dimensions", async ({ page }) => {
  await sizeTrigger(page).click();
  await page.getByRole("tab", { name: "Точные", exact: true }).click();
  await fillExactDimensions(page);
  await page.getByLabel("Вес", { exact: true }).fill("0");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Рассчитать", exact: true }).click();
  await expect(
    page.getByRole("form", { name: "Рассчитать доставку" }).getByRole("alert"),
  ).toHaveText(invalidMessage);
});

test("supports keyboard opening, tab navigation and Escape focus restoration", async ({
  page,
}) => {
  await sizeTrigger(page).focus();
  for (const key of ["Enter", "Space"]) {
    await sizeTrigger(page).press(key);
    await expect(sizeDialog(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(sizeTrigger(page)).toBeFocused();
  }
  await sizeTrigger(page).press("ArrowDown");
  const approximate = page.getByRole("tab", { name: "Примерные", exact: true });
  const exact = page.getByRole("tab", { name: "Точные", exact: true });
  await expect(approximate).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(exact).toBeFocused();
  await expect(exact).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("Home");
  await expect(approximate).toBeFocused();
  await page.keyboard.press("End");
  await expect(exact).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByLabel("Длина", { exact: true })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(sizeDialog(page)).not.toBeVisible();
  await expect(sizeTrigger(page)).toBeFocused();
});

test("selects a preset using only the keyboard", async ({ page }) => {
  await sizeTrigger(page).focus();
  await sizeTrigger(page).press("ArrowDown");
  await expect(
    page.getByRole("tab", { name: "Примерные", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("radio", { name: "Конверт 42х36х5 см", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(sizeTrigger(page)).toHaveText("Короб XS");
});

test("closes on an outside click and when Tab leaves the dropdown", async ({
  page,
}) => {
  await sizeTrigger(page).click();
  await page.getByRole("heading", { name: "Рассчитать доставку" }).click();
  await expect(sizeDialog(page)).not.toBeVisible();
  await sizeTrigger(page).click();
  await page.getByRole("tab", { name: "Точные", exact: true }).click();
  await page.getByLabel("Вес", { exact: true }).focus();
  await page.keyboard.press("Tab");
  await expect(sizeDialog(page)).not.toBeVisible();
  await expect(
    page.getByRole("button", { name: "Рассчитать", exact: true }),
  ).toBeFocused();
});

test("keeps scrolling inside the rounded panel and reaches the last option", async ({
  page,
}) => {
  await sizeTrigger(page).click();
  const dialog = sizeDialog(page);
  const scroll = page.getByTestId("parcel-size-scroll");
  const bounds = await scroll.evaluate((element) => {
    const inner = element.getBoundingClientRect();
    const outer = element.parentElement!.getBoundingClientRect();
    return {
      top: inner.top - outer.top,
      bottom: outer.bottom - inner.bottom,
      right: outer.right - inner.right,
      hasOverflow: element.scrollHeight > element.clientHeight,
      pageWidth: document.documentElement.scrollWidth,
      viewportWidth: innerWidth,
    };
  });
  expect(bounds.top).toBeGreaterThan(0);
  expect(bounds.bottom).toBeGreaterThan(0);
  expect(bounds.right).toBeGreaterThan(0);
  expect(bounds.hasOverflow).toBe(true);
  expect(bounds.pageWidth).toBe(bounds.viewportWidth);
  const last = dialog.getByRole("radio", {
    name: "Короб XL 60х35х30 см",
    exact: true,
  });
  await last.scrollIntoViewIfNeeded();
  await expect(last).toBeInViewport();
  expect(await scroll.evaluate((element) => element.scrollTop)).toBeGreaterThan(
    0,
  );
  await last.click();
  await expect(sizeTrigger(page)).toHaveText("Короб XL");
});
