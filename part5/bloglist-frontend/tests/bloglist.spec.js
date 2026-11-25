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

  test("Login form is shown", async ({ page }) => {
    await expect(
      page.getByRole("heading", { name: "Log in to application" }),
    ).toBeVisible();
    await expect(page.getByLabel("username")).toBeVisible();
    await expect(page.getByLabel("password")).toBeVisible();
    await expect(page.getByRole("button", { name: "login" })).toBeVisible();
  });

  test.describe("Login", () => {
    test("succeeds with correct credentials", async ({ page }) => {
      await page.getByLabel("username").fill("mluukkai");
      await page.getByLabel("password").fill("salainen");
      await page.getByRole("button", { name: "login" }).click();

      await expect(page.getByText("Matti Luukkainen logged in")).toBeVisible();
    });

    test("fails with wrong credentials", async ({ page }) => {
      await page.getByLabel("username").fill("mluukkai");
      await page.getByLabel("password").fill("wrong");
      await page.getByRole("button", { name: "login" }).click();

      const errorDiv = page.locator(".error");
      await expect(errorDiv).toContainText("wrong username or password");

      await expect(
        page.getByText("Matti Luukkainen logged in"),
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

      await expect(page.getByText("Matti Luukkainen logged in")).toBeVisible();
    });

    test("a new blog can be created", async ({ page }) => {
      await page.getByRole("button", { name: "create new blog" }).click();
      await page.getByLabel("title").fill("Playwright testing");
      await page.getByLabel("author").fill("Test Author");
      await page.getByLabel("url").fill("www.playwright.dev");
      await page.getByRole("button", { name: "create" }).click();

      const blog = page.locator(".blog").filter({ hasText: "Playwright testing" });
      await expect(blog).toContainText("Playwright testing Test Author");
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
        await expect(
          page.locator(".blog").filter({ hasText: "Playwright testing" }),
        ).toBeVisible();
      });

      test("the blog can be liked", async ({ page }) => {
        const blog = page.locator(".blog").filter({ hasText: "Playwright testing" });
        await blog.getByRole("button", { name: "view" }).click();
        await expect(blog.getByText("likes 0")).toBeVisible();

        await blog.getByRole("button", { name: "like" }).click();

        await expect(blog.getByText("likes 1")).toBeVisible();
      });

      test("the user who added the blog can delete it", async ({ page }) => {
        const blog = page.locator(".blog").filter({ hasText: "Playwright testing" });
        await blog.getByRole("button", { name: "view" }).click();

        page.on("dialog", (dialog) => dialog.accept());
        await blog.getByRole("button", { name: "remove" }).click();

        await expect(blog).toHaveCount(0);
      });

      test("only the user who added the blog sees the delete button", async ({
        page,
        request,
      }) => {
        const blog = page.locator(".blog").filter({ hasText: "Playwright testing" });
        await blog.getByRole("button", { name: "view" }).click();
        await expect(blog.getByRole("button", { name: "remove" })).toBeVisible();

        await request.post("http://localhost:3001/api/users", {
          data: {
            name: "Other User",
            username: "other",
            password: "password",
          },
        });

        await page.getByRole("button", { name: "logout" }).click();
        await page.getByLabel("username").fill("other");
        await page.getByLabel("password").fill("password");
        await page.getByRole("button", { name: "login" }).click();
        await expect(page.getByText("Other User logged in")).toBeVisible();

        await blog.getByRole("button", { name: "view" }).click();
        await expect(blog.getByText("www.playwright.dev")).toBeVisible();
        await expect(
          blog.getByRole("button", { name: "remove" }),
        ).not.toBeVisible();
      });
    });

    test("blogs are ordered by likes, most likes first", async ({
      page,
      request,
    }) => {
      const titles = ["first blog", "second blog", "third blog"];

      for (const title of titles) {
        await request.post("http://localhost:3001/api/blogs", {
          data: { title, author: "Author", url: `www.${title.replace(" ", "")}.com` },
          headers: { Authorization: `Bearer ${token}` },
        });
      }

      await page.reload();
      for (const title of titles) {
        await expect(page.locator(".blog").filter({ hasText: title })).toBeVisible();
      }

      const likes = { "second blog": 3, "third blog": 2, "first blog": 1 };

      for (const [title, times] of Object.entries(likes)) {
        const blog = page.locator(".blog").filter({ hasText: title });
        await blog.getByRole("button", { name: "view" }).click();

        for (let i = 1; i <= times; i++) {
          await blog.getByRole("button", { name: "like" }).click();
          await expect(blog.getByText(`likes ${i}`)).toBeVisible();
        }
      }

      const blogs = page.locator(".blog");
      await expect(blogs.nth(0)).toContainText("second blog");
      await expect(blogs.nth(1)).toContainText("third blog");
      await expect(blogs.nth(2)).toContainText("first blog");

      await page.reload();
      await expect(blogs.nth(0)).toContainText("second blog");
      await expect(blogs.nth(1)).toContainText("third blog");
      await expect(blogs.nth(2)).toContainText("first blog");
    });
  });
});
