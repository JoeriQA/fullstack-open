import { test, expect } from "@playwright/test";

test.describe("Blog app", () => {
  test.beforeEach(async ({ page, request }) => {
    await request.post("http://localhost:3001/api/testing/reset");
    await request.post("http://localhost:3001/api/users", {
      data: {
        name: "Matti Luukkainen",
        username: "mluukkai",
        password: "salainen",
      },
    });

    await page.goto("http://localhost:5173");
  });

  test.describe("Login", () => {
    test.beforeEach(async ({ page }) => {
      await page.getByRole("link", { name: "login" }).click();
    });

    test("succeeds with correct credentials", async ({ page }) => {
      await page.getByLabel("username").fill("mluukkai");
      await page.getByLabel("password").fill("salainen");
      await page.getByRole("button", { name: "login" }).click();

      await expect(page.getByRole("button", { name: "logout" })).toBeVisible();
      await expect(page.getByRole("link", { name: "create blog" })).toBeVisible();
    });

    test("fails with wrong credentials", async ({ page }) => {
      await page.getByLabel("username").fill("mluukkai");
      await page.getByLabel("password").fill("wrong");
      await page.getByRole("button", { name: "login" }).click();

      await expect(page.locator(".error")).toContainText(
        "wrong username or password",
      );
      await expect(
        page.getByRole("button", { name: "logout" }),
      ).not.toBeVisible();
    });
  });

  test.describe("When logged in", () => {
    let token;

    test.beforeEach(async ({ page, request }) => {
      const loginResponse = await request.post(
        "http://localhost:3001/api/login",
        { data: { username: "mluukkai", password: "salainen" } },
      );
      const user = await loginResponse.json();
      token = user.token;

      await page.evaluate((user) => {
        window.localStorage.setItem("user", JSON.stringify(user));
      }, user);
      await page.reload();

      await expect(page.getByRole("button", { name: "logout" })).toBeVisible();
    });

    test("a new blog can be created", async ({ page }) => {
      await page.getByRole("link", { name: "create blog" }).click();
      await page.getByLabel("title").fill("Playwright testing");
      await page.getByLabel("author").fill("Test Author");
      await page.getByLabel("url").fill("www.playwright.dev");
      await page.getByRole("button", { name: "create" }).click();

      await expect(
        page.getByRole("link", { name: "Playwright testing by Test Author" }),
      ).toBeVisible();
    });

    test.describe("and a blog exists", () => {
      test.beforeEach(async ({ page, request }) => {
        await request.post("http://localhost:3001/api/blogs", {
          data: {
            title: "Playwright testing",
            author: "Test Author",
            url: "www.playwright.dev",
          },
          headers: { Authorization: `Bearer ${token}` },
        });

        await page.reload();
        await page
          .getByRole("link", { name: "Playwright testing by Test Author" })
          .click();
      });

      test("the blog can be liked", async ({ page }) => {
        await expect(page.getByText("likes 0")).toBeVisible();

        await page.getByRole("button", { name: "like" }).click();

        await expect(page.getByText("likes 1")).toBeVisible();
      });

      test("the blog can be deleted", async ({ page }) => {
        page.on("dialog", (dialog) => dialog.accept());
        await page.getByRole("button", { name: "remove" }).click();

        await expect(
          page.getByRole("link", { name: "Playwright testing by Test Author" }),
        ).toHaveCount(0);

        await page.reload();
        await expect(
          page.getByRole("link", { name: "Playwright testing by Test Author" }),
        ).toHaveCount(0);
      });
    });
  });
});
