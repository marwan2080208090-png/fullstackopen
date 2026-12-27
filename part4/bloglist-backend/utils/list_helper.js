const dummy = () => 1

const totalLikes = (blogs) => blogs.reduce((sum, blog) => sum + blog.likes, 0)

const favoriteBlog = (blogs) => {
  if (blogs.length === 0) {
    return null
  }
  return blogs.reduce((best, blog) => (blog.likes > best.likes ? blog : best))
}

const mostBlogs = (blogs) => {
  if (blogs.length === 0) {
    return null
  }

  const counts = new Map()
  blogs.forEach((blog) => counts.set(blog.author, (counts.get(blog.author) || 0) + 1))

  let topAuthor = null
  let topCount = 0
  counts.forEach((count, author) => {
    if (count > topCount) {
      topAuthor = author
      topCount = count
    }
  })

  return { author: topAuthor, blogs: topCount }
}

const mostLikes = (blogs) => {
  if (blogs.length === 0) {
    return null
  }

  const likes = new Map()
  blogs.forEach((blog) => likes.set(blog.author, (likes.get(blog.author) || 0) + blog.likes))

  let topAuthor = null
  let topLikes = -1
  likes.forEach((count, author) => {
    if (count > topLikes) {
      topAuthor = author
      topLikes = count
    }
  })

  return { author: topAuthor, likes: topLikes }
}

module.exports = { dummy, totalLikes, favoriteBlog, mostBlogs, mostLikes }
