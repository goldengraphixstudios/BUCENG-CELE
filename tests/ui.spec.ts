import { test, expect } from "@playwright/test";

test("home and topic review flow", async ({ page }, testInfo) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", { name: /Seamless board exam prep/i }),
  ).toBeVisible();

  await page.getByRole("button", { name: "Toggle dark mode" }).click();

  await page.screenshot({
    path: testInfo.outputPath("home-dark.png"),
    fullPage: true,
  });

  await page.getByRole("link", { name: /Fundamentals of Fluid Flow/i }).click();

  await expect(
    page.getByRole("heading", { name: /Fundamentals of Fluid Flow/i }),
  ).toBeVisible();

  await page
    .getByTestId("question-fundamentals-of-fluid-flow-s01")
    .getByRole("button", { name: /Show Solution/i })
    .click();

  await page.getByTestId("toggle-all").click();

  await page.screenshot({
    path: testInfo.outputPath("topic-expanded.png"),
    fullPage: true,
  });

  const questionLink = page.getByTestId(
    "question-link-fundamentals-of-fluid-flow-s01",
  );

  await expect(questionLink).toHaveAttribute(
    "href",
    /question\/fundamentals-of-fluid-flow-s01/,
  );

  const href = await questionLink.getAttribute("href");
  if (href) {
    await page.goto(href);
  }

  await expect(page).toHaveURL(/question\/fundamentals-of-fluid-flow-s01/);

  await page.getByRole("button", { name: /Show Solution/i }).click();

  await page.screenshot({
    path: testInfo.outputPath("question-page.png"),
    fullPage: true,
  });
});
