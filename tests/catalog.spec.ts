import { expect, test, type Page } from "@playwright/test";

async function openHeaderMenu(page: Page, label: "Tools" | "Stacks") {
  await page.getByRole("button", { name: label, exact: true }).hover();
}

function headerLink(page: Page, name: RegExp) {
  return page.locator("header").getByRole("link", { name });
}

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("homepage opens a tool from the showcase", async ({ page }) => {
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "See the tools people use to build apps",
    }),
  ).toBeVisible();

  await page.locator('a[href="/tools/react"]').first().click();

  await expect(page).toHaveURL(/\/tools\/react$/);
  await expect(page.getByRole("heading", { level: 1, name: "React" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Overview" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Alternatives" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Integrations" })).toBeVisible();
});

test("search opens a tool page", async ({ page }) => {
  await page.getByRole("button", { name: /^Search/ }).click();
  await page.getByPlaceholder("Search tools, stacks, makers...").fill("React");

  const result = page
    .locator("#search-results")
    .getByRole("option")
    .filter({ has: page.getByText("React", { exact: true }) })
    .first();
  await expect(result).toBeVisible();
  await result.click();

  await expect(page).toHaveURL(/\/tools\/react$/);
  await expect(page.getByRole("heading", { level: 1, name: "React" })).toBeVisible();
});

test("tools catalog opens a tool", async ({ page }) => {
  await openHeaderMenu(page, "Tools");
  await headerLink(page, /^Browse Tools/).click();

  await expect(page).toHaveURL(/\/tools$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/tools/i);
  await expect(page.getByText(/Showing \d+ tools/)).toBeVisible();

  const toolLink = page.locator("main").locator('a[href^="/tools/"]').filter({
    hasText: /.+/,
  });
  const hrefs = await toolLink.evaluateAll((links) =>
    links
      .map((link) => link.getAttribute("href") || "")
      .filter((href) => /^\/tools\/[^/]+$/.test(href)),
  );
  expect(hrefs.length).toBeGreaterThan(0);

  const href = hrefs[0];
  const name = (
    await page.locator("main").locator(`a[href="${href}"]`).first().innerText()
  ).trim();
  await page.locator("main").locator(`a[href="${href}"]`).first().click();

  await expect(page).toHaveURL(new RegExp(`${href}$`));
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
});

test("stacks catalog opens a stack", async ({ page }) => {
  await openHeaderMenu(page, "Stacks");
  await headerLink(page, /^Browse Stacks/).click();

  await expect(page).toHaveURL(/\/stacks$/);
  await expect(
    page.getByRole("heading", { level: 1, name: /tech stacks/i }),
  ).toBeVisible();
  await expect(page.getByText(/Showing \d+–\d+ of \d+ stacks/)).toBeVisible();

  const hrefs = await page.locator("main").locator('a[href^="/stacks/"]').evaluateAll((links) =>
    links
      .map((link) => link.getAttribute("href") || "")
      .filter((href) => /^\/stacks\/[^/]+$/.test(href)),
  );
  expect(hrefs.length).toBeGreaterThan(0);

  const href = hrefs[0];
  const name = (
    await page.locator("main").locator(`a[href="${href}"]`).first().innerText()
  ).trim();
  await page.locator("main").locator(`a[href="${href}"]`).first().click();

  await expect(page).toHaveURL(new RegExp(`${href}$`));
  await expect(page.getByRole("heading", { level: 1 })).toContainText(name);
});

test("compare opens a price comparison", async ({ page }) => {
  await openHeaderMenu(page, "Tools");
  await headerLink(page, /^Compare tools/).click();

  await expect(page).toHaveURL(/\/compare$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Compare by price" }),
  ).toBeVisible();

  const card = page.locator("main").getByRole("link", { name: / vs / }).first();
  const label = (await card.getAttribute("aria-label")) || "";
  expect(label).toMatch(/ vs /);
  await card.click();

  await expect(page).toHaveURL(/\/compare\/.+/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(label);
});
