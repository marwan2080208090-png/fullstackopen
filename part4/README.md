# Part 4 - Testing Express servers, user administration

`bloglist-backend` - exercises 4.1-4.23:

- 4.1-4.2 blog list structure and first API tests
- 4.3-4.7 helper functions and their unit tests (`utils/list_helper.js`)
- 4.8-4.12 API tests with supertest
- 4.13-4.14 deleting and updating blogs
- 4.15-4.23 users, bcrypt password hashing, token authentication, token/user middleware, tests for invalid tokens

```bash
cd bloglist-backend
npm install
cp .env.example .env   # MongoDB URI and a SECRET
npm run dev
npm test               # runs the whole test suite against an in-memory MongoDB
```

The test suite uses `mongodb-memory-server`, so no MongoDB installation is needed to run it.
