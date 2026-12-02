import { useParams, useNavigate } from "react-router-dom";
import Notification from "./Notification";

const Blog = ({ blogs, user, updateLikes, deleteBlog, notification }) => {
  const id = useParams().id;
  const blog = blogs.find((n) => n.id === id);
  const navigate = useNavigate();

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
    display: blog.user?.name === user?.name ? "" : "none",
  };

  const addLike = async (event) => {
    event.preventDefault();

    updateLikes({ ...blog, likes: blog.likes + 1 });
  };

  const removeBlog = async (event) => {
    event.preventDefault();

    if (window.confirm(`Remove blog ${blog.title} by ${blog.author}`)) {
      deleteBlog(blog.id);
      navigate("/");
    }
  };

  return (
    <div style={blogStyle} className="blog">
      <Notification message={notification?.message} type={notification?.type} />
      <div>
        {blog.title} {blog.author}
      </div>
      <div>{blog.url}</div>
      <div>
        likes {blog.likes}
        <button
          onClick={addLike}
          style={{
            display: user ? "" : "none",
          }}
        >
          like
        </button>
      </div>
      <div>{blog.user?.name}</div>
      <button style={buttonStyle} onClick={removeBlog}>
        remove
      </button>
    </div>
  );
};

export default Blog;
