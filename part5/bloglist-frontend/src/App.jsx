import { useState, useEffect } from "react";
import { Routes, Route, Link, useNavigate } from "react-router-dom";
import LoginForm from "./components/LoginForm";
import BlogList from "./components/BlogList";
import Blog from "./components/Blog";
import BlogForm from "./components/BlogForm";
import blogService from "./services/blogs";

const App = () => {
  const [user, setUser] = useState(null);
  const [blogs, setBlogs] = useState([]);
  const [notification, setNotification] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const loggedUserJSON = window.localStorage.getItem("user");
    if (loggedUserJSON) {
      const user = JSON.parse(loggedUserJSON);
      setUser(user);
    }
  }, []);

  useEffect(() => {
    blogService.getAll().then((blogs) => {
      blogs.sort((a, b) => b.likes - a.likes);
      setBlogs(blogs);
    });
  }, []);

  const handleLogout = async (event) => {
    event.preventDefault();

    window.localStorage.removeItem("user");
    setUser(null);
    navigate("/");
  };

  const updateBlog = async (blogObject) => {
    try {
      const blog = await blogService.update(blogObject, user.token);
      const newBlogs = blogs.map((p) => (p.id !== blog.id ? p : blogObject));

      setBlogs(newBlogs.sort((a, b) => b.likes - a.likes));
    } catch {
      setNotification({ message: "updating blog failed", type: "error" });
      setTimeout(() => {
        setNotification(null);
      }, 5000);
    }
  };

  const deleteBlog = async (blogId) => {
    try {
      await blogService.remove(blogId, user.token);

      setBlogs(blogs.filter((b) => b.id !== blogId));
    } catch {
      setNotification({ message: "deleting blog failed", type: "error" });
      setTimeout(() => {
        setNotification(null);
      }, 5000);
    }
  };

  const postBlog = async (blogObject) => {
    try {
      const blog = await blogService.create(blogObject, user.token);
      blog.user = user;
      setBlogs(blogs.concat(blog));

      setNotification({
        message: `a new blog ${blog.title} by ${blog.author} added`,
        type: "notification",
      });
      setTimeout(() => {
        setNotification(null);
      }, 5000);
    } catch {
      setNotification({ message: "blog creation failed", type: "error" });
      setTimeout(() => {
        setNotification(null);
      }, 5000);
    }
  };

  const padding = {
    padding: 5,
  };

  if (user === null) {
    return (
      <>
        <div>
          <Link style={padding} to="/">
            blogs
          </Link>
          <Link style={padding} to="/login">
            login
          </Link>
        </div>
        <Routes>
          <Route path="/" element={<BlogList blogs={blogs} />} />
          <Route path="/login" element={<LoginForm setUser={setUser} />} />
          <Route
            path="/blogs/:id"
            element={
              <Blog
                blogs={blogs}
                user={user}
                notification={notification}
                updateLikes={updateBlog}
                deleteBlog={deleteBlog}
              />
            }
          />
        </Routes>
      </>
    );
  } else {
    return (
      <>
        <div>
          <Link style={padding} to="/">
            blogs
          </Link>
          <Link style={padding} to="/blogs/create">
            create blog
          </Link>
          <button onClick={handleLogout}>logout</button>
        </div>
        <Routes>
          <Route path="/" element={<BlogList blogs={blogs} />} />
          <Route
            path="/blogs/create"
            element={<BlogForm createBlog={postBlog} />}
          />
          <Route
            path="/blogs/:id"
            element={
              <Blog
                blogs={blogs}
                user={user}
                notification={notification}
                updateLikes={updateBlog}
                deleteBlog={deleteBlog}
              />
            }
          />
        </Routes>
      </>
    );
  }
};

export default App;
