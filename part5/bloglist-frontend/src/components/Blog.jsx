import { useState } from "react";

const Blog = ({ blog, user, updateLikes, deleteBlog }) => {
  const [visible, setVisible] = useState(false);

  const blogStyle = {
    paddingTop: 10,
    paddingLeft: 2,
    border: "solid",
    borderWidth: 1,
    marginBottom: 5,
  };

  const buttonStyle = {
    color: "black",
    backgroundImage: "linear-gradient(to top, #4286f6, #6fa3f7)",
    borderStyle: "hidden",
    borderRadius: 5,
    paddingLeft: 10,
    paddingRight: 10,
    display: blog.user?.name === user.name ? "" : "none",
  };

  const showWhenVisible = { display: visible ? "" : "none" };

  const toggleVisibility = () => {
    setVisible(!visible);
  };

  const addLike = async (event) => {
    event.preventDefault();

    updateLikes({ ...blog, likes: blog.likes + 1 });
  };

  const removeBlog = async (event) => {
    event.preventDefault();

    if (window.confirm(`Remove blog ${blog.title} by ${blog.author}`)) {
      deleteBlog(blog.id);
    }
  };

  return (
    <div style={blogStyle} className="blog">
      <div>
        {blog.title} {blog.author}
        <button onClick={toggleVisibility}>{visible ? "hide" : "view"}</button>
      </div>
      <div style={showWhenVisible}>
        <div>{blog.url}</div>
        <div>
          likes {blog.likes}
          <button onClick={addLike}>like</button>
        </div>
        <div>{blog.user?.name}</div>

        <button style={buttonStyle} onClick={removeBlog}>
          remove
        </button>
      </div>
    </div>
  );
};

export default Blog;
