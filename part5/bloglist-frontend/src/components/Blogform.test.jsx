import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import BlogForm from "./BlogForm";

test("should create a new blog with right details", async () => {
  const createBlog = vi.fn();
  const user = userEvent.setup();

  render(<BlogForm createBlog={createBlog} />);

  const titleElement = screen.getByLabelText("title");
  const authorElement = screen.getByLabelText("author");
  const urlElement = screen.getByLabelText("url");
  const createButton = screen.getByText("create");

  await user.type(titleElement, "test title");
  await user.type(authorElement, "test author");
  await user.type(urlElement, "https://test.nl");
  await user.click(createButton);

  expect(createBlog.mock.calls).toHaveLength(1);
  expect(createBlog.mock.calls[0][0].title).toBe("test title");
  expect(createBlog.mock.calls[0][0].author).toBe("test author");
  expect(createBlog.mock.calls[0][0].url).toBe("https://test.nl");
});
