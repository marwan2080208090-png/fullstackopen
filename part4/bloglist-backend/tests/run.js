const assert = require('node:assert')
const { MongoMemoryServer } = require('mongodb-memory-server')

const listHelperTests = require('./list_helper.test')

async function main() {
  listHelperTests()
  console.log('list_helper tests passed')

  const mongod = await MongoMemoryServer.create()
  process.env.NODE_ENV = 'test'
  process.env.MONGODB_URI = mongod.getUri()
  process.env.TEST_MONGODB_URI = mongod.getUri()
  process.env.SECRET = 'test-secret'

  const request = require('supertest')
  const mongoose = require('mongoose')
  const app = require('../app')
  await mongoose.connection.asPromise()

  const Blog = require('../models/blog')
  const User = require('../models/user')

  const initialBlogs = [
    { title: 'React patterns', author: 'Michael Chan', url: 'https://reactpatterns.com/', likes: 7 },
    { title: 'Go To Statement Considered Harmful', author: 'Edsger W. Dijkstra', url: 'http://example.com/ewd', likes: 5 },
  ]

  await Blog.deleteMany({})
  await Blog.insertMany(initialBlogs)

  // GET all blogs
  let res = await request(app).get('/api/blogs')
  assert.strictEqual(res.status, 200)
  assert.strictEqual(res.body.length, 2)
  assert.ok(res.body[0].id, 'blogs use id instead of _id')

  // POST without a token
  res = await request(app)
    .post('/api/blogs')
    .send({ title: 'No token', author: 'x', url: 'http://example.com/no-token', likes: 0 })
  assert.strictEqual(res.status, 401)

  // create a user
  res = await request(app).post('/api/users').send({ username: 'mluukkai', name: 'Matti Luukkainen', password: 'salainen' })
  assert.strictEqual(res.status, 201)
  assert.strictEqual(res.body.username, 'mluukkai')
  assert.strictEqual(res.body.passwordHash, undefined, 'passwordHash is not returned')

  // duplicate username
  res = await request(app).post('/api/users').send({ username: 'mluukkai', name: 'Matti', password: 'salainen' })
  assert.strictEqual(res.status, 400)

  // short password
  res = await request(app).post('/api/users').send({ username: 'root', name: 'Superuser', password: 'sa' })
  assert.strictEqual(res.status, 400)

  // login
  res = await request(app).post('/api/login').send({ username: 'mluukkai', password: 'salainen' })
  assert.strictEqual(res.status, 200)
  const token = res.body.token
  assert.ok(token)

  // wrong password
  res = await request(app).post('/api/login').send({ username: 'mluukkai', password: 'wrong' })
  assert.strictEqual(res.status, 401)

  // POST with token
  res = await request(app)
    .post('/api/blogs')
    .set('Authorization', `Bearer ${token}`)
    .send({ title: 'Type wars', author: 'Robert C. Martin', url: 'http://example.com/typewars', likes: 2 })
  assert.strictEqual(res.status, 201)
  assert.strictEqual(res.body.user.username, 'mluukkai')
  const newBlogId = res.body.id

  // POST without likes -> defaults to 0
  res = await request(app)
    .post('/api/blogs')
    .set('Authorization', `Bearer ${token}`)
    .send({ title: 'No likes', author: 'Someone', url: 'http://example.com/no-likes' })
  assert.strictEqual(res.status, 201)
  assert.strictEqual(res.body.likes, 0)

  // POST without title or url -> 400
  res = await request(app)
    .post('/api/blogs')
    .set('Authorization', `Bearer ${token}`)
    .send({ author: 'Nobody' })
  assert.strictEqual(res.status, 400)

  // users endpoint lists blogs
  res = await request(app).get('/api/users')
  assert.strictEqual(res.status, 200)
  assert.strictEqual(res.body[0].blogs.length, 2)

  // update likes
  res = await request(app).put(`/api/blogs/${newBlogId}`).send({ likes: 42 })
  assert.strictEqual(res.status, 200)
  assert.strictEqual(res.body.likes, 42)

  // delete a blog created by another user -> 403
  const otherUser = await User.create({ username: 'other', name: 'Other', passwordHash: 'x' })
  const otherToken = require('jsonwebtoken').sign({ username: 'other', id: otherUser._id }, process.env.SECRET)
  res = await request(app).delete(`/api/blogs/${newBlogId}`).set('Authorization', `Bearer ${otherToken}`)
  assert.strictEqual(res.status, 403)

  // delete own blog
  res = await request(app).delete(`/api/blogs/${newBlogId}`).set('Authorization', `Bearer ${token}`)
  assert.strictEqual(res.status, 204)

  // delete with malformatted id
  res = await request(app).delete('/api/blogs/12345').set('Authorization', `Bearer ${token}`)
  assert.strictEqual(res.status, 400)

  await mongoose.disconnect()
  await mongod.stop()
  console.log('ALL PART 4 TESTS PASSED')
}

main().catch(async (error) => {
  console.error('TEST FAILED:', error.message)
  process.exit(1)
})
