import { useState } from 'react'

const Blog = ({ blog, onLike, onDelete, canRemove }) => {
  const [visible, setVisible] = useState(false)

  const toggleVisibility = () => setVisible(!visible)

  const handleLike = () => onLike({ ...blog, likes: blog.likes + 1, user: blog.user?.id ?? blog.user })

  return (
    <div className="blog">
      <span className="title">{blog.title}</span> by <span className="author">{blog.author}</span>{' '}
      <button onClick={toggleVisibility}>{visible ? 'hide' : 'view'}</button>
      {visible && (
        <div className="details">
          <div>{blog.url}</div>
          <div>
            likes <span className="likes">{blog.likes}</span>{' '}
            <button className="likeButton" onClick={handleLike}>
              like
            </button>
          </div>
          <div>{blog.user?.name || blog.user?.username}</div>
          {canRemove && (
            <button className="removeButton" onClick={() => onDelete(blog)}>
              remove
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export default Blog
