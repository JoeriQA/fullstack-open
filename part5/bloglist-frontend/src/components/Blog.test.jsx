import { render, screen } from "@testing-library/react";
import Blog from "./Blog";

test("renders only title and author initially", () => {
  const blog = {
    title: "test title",
    author: "test author",
    url: "www.test.nl",
    likes: 6,
    user: {
      username: "testuser",
      name: "Mr. Test",
      id: "6a8ee03341bcfcde27db71cd",
    },
    id: "6aa156d01ad012c9bf0cf871",
  };

  const user = {
    username: "testuser",
    name: "Mr. Test",
    id: "6a8ee03341bcfcde27db71cd",
  };

  render(<Blog blog={blog} user={user} />);

  const titleElement = screen.getByText("test title", { exact: false });
  const urlElement = screen.getByText("www.test.nl");
  const likesElement = screen.getByText("likes", { exact: false });

  expect(titleElement).toBeVisible();
  expect(urlElement).not.toBeVisible();
  expect(likesElement).not.toBeVisible();
});
