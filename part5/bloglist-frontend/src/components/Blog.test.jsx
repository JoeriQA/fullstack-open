import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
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

  const titleAuthorElement = screen.getByText("test title", { exact: false });
  const urlElement = screen.getByText("www.test.nl");
  const likesElement = screen.getByText("likes", { exact: false });

  expect(titleAuthorElement).toBeVisible();
  expect(urlElement).not.toBeVisible();
  expect(likesElement).not.toBeVisible();
});

test("renders blog url and likes when show button is clicked", async () => {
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

  const testUser = userEvent.setup();

  render(<Blog blog={blog} user={user} />);

  const titleAuthorElement = screen.getByText("test title", { exact: false });
  const urlElement = screen.getByText("www.test.nl");
  const likesElement = screen.getByText("likes", { exact: false });
  const showButton = screen.getByText("view");

  await testUser.click(showButton);

  expect(titleAuthorElement).toBeVisible();
  expect(urlElement).toBeVisible();
  expect(likesElement).toBeVisible();
});

test("renders blog url and likes when show button is clicked", async () => {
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

  const testUser = userEvent.setup();

  render(<Blog blog={blog} user={user} />);

  const titleAuthorElement = screen.getByText("test title", { exact: false });
  const urlElement = screen.getByText("www.test.nl");
  const likesElement = screen.getByText("likes", { exact: false });
  const showButton = screen.getByText("view");

  await testUser.click(showButton);

  expect(titleAuthorElement).toBeVisible();
  expect(urlElement).toBeVisible();
  expect(likesElement).toBeVisible();
});

test("clicking like button twice should trigger eventhandler twice", async () => {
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
  const mockHandler = vi.fn();

  const testUser = userEvent.setup();

  render(<Blog blog={blog} user={user} updateLikes={mockHandler} />);

  const showButton = screen.getByText("view");
  const likeButton = screen.getByText("like");

  await testUser.click(showButton);
  await testUser.dblClick(likeButton);

  expect(mockHandler.mock.calls).toHaveLength(2);
});
