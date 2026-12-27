const assert = require('node:assert')
const { MongoMemoryServer } = require('mongodb-memory-server')
const mongoose = require('mongoose')

let mongod
let request
let app

async function main() {
  mongod = await MongoMemoryServer.create()
  process.env.MONGODB_URI = mongod.getUri()

  app = require('../app')
  request = require('supertest')
  await mongoose.connection.asPromise()

  let res = await request(app).get('/api/info')
  assert.strictEqual(res.status, 200)
  assert.match(res.text, /Phonebook has info for 0 people/)

  res = await request(app).post('/api/persons').send({ name: 'Ada Lovelace', number: '040-1234567' })
  assert.strictEqual(res.status, 201)
  const created = res.body
  assert.strictEqual(created.name, 'Ada Lovelace')
  assert.ok(created.id)

  res = await request(app).post('/api/persons').send({ name: 'No Number' })
  assert.strictEqual(res.status, 400)

  res = await request(app).post('/api/persons').send({ name: 'Ada Lovelace', number: '050-7654321' })
  assert.strictEqual(res.status, 400)

  res = await request(app).post('/api/persons').send({ name: 'Grace Hopper', number: 'not-a-number' })
  assert.strictEqual(res.status, 400)

  res = await request(app).get('/api/persons')
  assert.strictEqual(res.status, 200)
  assert.strictEqual(res.body.length, 1)

  res = await request(app).get(`/api/persons/${created.id}`)
  assert.strictEqual(res.status, 200)
  assert.strictEqual(res.body.name, 'Ada Lovelace')

  res = await request(app).put(`/api/persons/${created.id}`).send({ name: 'Ada Lovelace', number: '040-9999999' })
  assert.strictEqual(res.status, 200)
  assert.strictEqual(res.body.number, '040-9999999')

  res = await request(app).get('/api/persons/12345')
  assert.strictEqual(res.status, 400)

  res = await request(app).get('/api/persons/5f1f1f1f1f1f1f1f1f1f1f1f')
  assert.strictEqual(res.status, 404)

  res = await request(app).get('/api/nope')
  assert.strictEqual(res.status, 404)

  res = await request(app).delete(`/api/persons/${created.id}`)
  assert.strictEqual(res.status, 204)
  res = await request(app).get('/api/persons')
  assert.strictEqual(res.body.length, 0)

  await mongoose.disconnect()
  await mongod.stop()
  console.log('ALL BACKEND TESTS PASSED')
}

main().catch(async (error) => {
  console.error('TEST FAILED:', error.message)
  try {
    await mongoose.disconnect()
    await mongod?.stop()
  } catch (cleanupError) {
    console.error('cleanup failed:', cleanupError.message)
  }
  process.exit(1)
})
