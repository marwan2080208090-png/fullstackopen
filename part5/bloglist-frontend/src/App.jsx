import { useEffect, useState } from 'react'
import Blog from './components/Blog'
import BlogForm from './components/BlogForm'
import LoginForm from './components/LoginForm'
import Notification from './components/Notification'
import blogService from './services/blogs'
import loginService from './services/login'

const App = () => {
  const [blogs, setBlogs] = useState([])
  const [user, setUser] = useState(null)
  const [message, setMessage] = useState(null)
  const [showForm, setShowForm] = useState(false)

  useEffect(() => {
    blogService.getAll().then((blogs) => setBlogs(sortByLikes(blogs)))
  }, [])

  useEffect(() => {
    const loggedUserJSON = window.localStorage.getItem('loggedBlogappUser')
    if (loggedUserJSON) {
      const user = JSON.parse(loggedUserJSON)
      setUser(user)
      blogService.setToken(user.token)
    }
  }, [])

  const sortByLikes = (list) => [...list].sort((a, b) => b.likes - a.likes)

  const notify = (text, type = 'success') => {
    setMessage({ text, type })
    setTimeout(() => setMessage(null), 5000)
  }

  const handleLogin = async (credentials) => {
    try {
      const user = await loginService.login(credentials)
      window.localStorage.setItem('loggedBlogappUser', JSON.stringify(user))
      blogService.setToken(user.token)
      setUser(user)
      notify(`${user.name} logged in`)
    } catch {
      notify('wrong username or password', 'error')
    }
  }

  const handleLogout = () => {
    window.localStorage.removeItem('loggedBlogappUser')
    setUser(null)
  }

  const addBlog = async (blogObject) => {
    try {
      const created = await blogService.create(blogObject)
      setBlogs(sortByLikes(blogs.concat(created)))
      notify(`a new blog ${created.title} by ${created.author} added`)
      setShowForm(false)
    } catch {
      notify('could not create the blog', 'error')
    }
  }

  const likeBlog = async (blog) => {
    const updated = await blogService.update(blog.id, {
      title: blog.title,
      author: blog.author,
      url: blog.url,
      likes: blog.likes,
    })
    setBlogs(sortByLikes(blogs.map((b) => (b.id === updated.id ? updated : b))))
  }

  const deleteBlog = async (blog) => {
    if (!window.confirm(`Remove blog ${blog.title} by ${blog.author}?`)) return
    try {
      await blogService.remove(blog.id)
      setBlogs(blogs.filter((b) => b.id !== blog.id))
      notify(`removed ${blog.title}`)
    } catch {
      notify('could not remove the blog', 'error')
    }
  }

  if (!user) {
    return (
      <div>
        <Notification message={message} />
        <LoginForm onLogin={handleLogin} />
      </div>
    )
  }

  return (
    <div>
      <h2>blogs</h2>
      <Notification message={message} />
      <p>
        {user.name} logged in <button onClick={handleLogout}>logout</button>
      </p>
      {showForm ? (
        <BlogForm onCreate={addBlog} />
      ) : (
        <button onClick={() => setShowForm(true)}>new blog</button>
      )}
      <div className="blogList">
        {blogs.map((blog) => (
          <Blog
            key={blog.id}
            blog={blog}
            onLike={likeBlog}
            onDelete={deleteBlog}
            canRemove={blog.user && (blog.user.username === user.username || blog.user === user.username)}
          />
        ))}
      </div>
    </div>
  )
}

export default App
