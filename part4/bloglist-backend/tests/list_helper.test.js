const assert = require('node:assert')
const listHelper = require('../utils/list_helper')

const listWithOneBlog = [
  { _id: '5a422aa71b54a676234d17f8', title: 'Go To Statement Considered Harmful', author: 'Edsger W. Dijkstra', url: 'https://homepages.cwi.nl/~storm/teaching/reader/Dijkstra68.pdf', likes: 5 },
]

const blogs = [
  { _id: '1', title: 'React patterns', author: 'Michael Chan', url: 'https://reactpatterns.com/', likes: 7 },
  { _id: '2', title: 'Go To Statement Considered Harmful', author: 'Edsger W. Dijkstra', url: 'http://www.u.arizona.edu/~rubinson/copyright_violations/Go_To_Considered_Harmful.html', likes: 5 },
  { _id: '3', title: 'Canonical string reduction', author: 'Edsger W. Dijkstra', url: 'http://www.cs.utexas.edu/~EWD/transcriptions/EWD08xx/EWD808.html', likes: 12 },
  { _id: '4', title: 'First class tests', author: 'Robert C. Martin', url: 'http://blog.cleancoder.com/uncle-bob/2017/05/05/TestDefinitions.htmll', likes: 10 },
  { _id: '5', title: 'TDD harms architecture', author: 'Robert C. Martin', url: 'http://blog.cleancoder.com/uncle-bob/2017/03/03/TDD-Harms-Architecture.html', likes: 0 },
  { _id: '6', title: 'Type wars', author: 'Robert C. Martin', url: 'http://blog.cleancoder.com/uncle-bob/2016/05/01/TypeWars.html', likes: 2 },
]

const run = () => {
  assert.strictEqual(listHelper.dummy([]), 1)

  assert.strictEqual(listHelper.totalLikes([]), 0)
  assert.strictEqual(listHelper.totalLikes(listWithOneBlog), 5)
  assert.strictEqual(listHelper.totalLikes(blogs), 36)

  assert.strictEqual(listHelper.favoriteBlog([]), null)
  assert.deepStrictEqual(listHelper.favoriteBlog(blogs), blogs[2])

  assert.strictEqual(listHelper.mostBlogs([]), null)
  assert.deepStrictEqual(listHelper.mostBlogs(blogs), { author: 'Robert C. Martin', blogs: 3 })

  assert.strictEqual(listHelper.mostLikes([]), null)
  assert.deepStrictEqual(listHelper.mostLikes(blogs), { author: 'Edsger W. Dijkstra', likes: 17 })
}

module.exports = run
