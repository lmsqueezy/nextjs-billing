import { expect, test } from "@playwright/test";

let mockatooOrigin: string;

test.beforeAll(async () => {
  const { MOCKATOO_URL } = await import("@mockatoo/connect-authjs");
  mockatooOrigin = new URL(MOCKATOO_URL).origin;
});

const email = process.env.MOCKATOO_TEST_EMAIL;
const password = process.env.MOCKATOO_TEST_PASSWORD;

test("Sign in with GitHub opens the mock GitHub login page", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Sign in with GitHub" }).click();
  await expect(page).toHaveURL((url) => url.origin === mockatooOrigin);
  await expect(page.locator("#email")).toBeVisible();
});

// This test finishes sign-in through the mock, so the Drizzle adapter writes
// the user and session to POSTGRES_URL; it skips without credentials or a
// database so CI stays green.
test("signs in with GitHub and opens the dashboard", async ({ page }) => {
  test.skip(
    !email || !password,
    "Set MOCKATOO_TEST_EMAIL and MOCKATOO_TEST_PASSWORD to run the full sign-in test.",
  );
  test.skip(
    !process.env.POSTGRES_URL,
    "Set POSTGRES_URL to a database with the schema pushed (pnpm db:push) to run the full sign-in test.",
  );

  await page.goto("/");
  await page.getByRole("button", { name: "Sign in with GitHub" }).click();

  // Confirm the page is on the Mockatoo host BEFORE filling anything.
  await expect(page).toHaveURL((url) => url.origin === mockatooOrigin);

  await page.locator("#email").fill(email ?? "");
  await page.locator("#password").fill(password ?? "");
  await page.getByRole("button", { name: "Log in with password" }).click();
  await page.getByRole("button", { name: "Authorize" }).click();

  await expect(page).toHaveURL(/\/dashboard$/);

  const response = await page.request.get("/api/auth/session");
  const session = (await response.json()) as {
    user?: { email?: string | null };
  } | null;
  expect(session?.user?.email).toBeTruthy();
});
