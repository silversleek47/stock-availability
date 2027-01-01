# Parts Stock

A MERN app that tracks how many of each part a showroom has. It replaces a paper register: staff record every part that comes in or goes out, and the app keeps the count and shows what to reorder.

**Tech:** MongoDB, Mongoose, Express, React, Redux Toolkit, React Router, Tailwind CSS, Node.js, JWT, bcrypt

![Dashboard with the parts that need reordering](docs/dashboard.png)

## Features

- Sign up and log in, with a JWT kept in an HTTP-only cookie
- Two roles: a manager adds, edits and deletes parts, and everyone records stock
- Search parts by name, number or category, and filter by low or out of stock
- Record parts as received, sold or used
- A history of every change: who, when, how many and the stock left
- A dashboard with totals and the parts that need reordering

## Run it locally

You need [Node.js](https://nodejs.org) 22.12 or later, [Git](https://git-scm.com), and MongoDB. For MongoDB, either install [Community Server](https://www.mongodb.com/try/download/community) and keep it running, or use a free [Atlas](https://www.mongodb.com/atlas) cluster.

1. Get the code.

   ```sh
   git clone https://github.com/silversleek47/stock-availability.git
   cd stock-availability
   ```

2. Install everything. This one command covers the server and the client.

   ```sh
   npm install
   ```

3. Create the settings file `server/.env` by copying the example.

   ```sh
   cp server/.env.example server/.env
   ```

   In the Windows Command Prompt, use `copy server\.env.example server\.env`.

4. Open `server/.env`. Change `JWT_SECRET` to any long random text. If you use Atlas, set `MONGO_URI` to your connection string with `/parts-stock` before the `?`.

5. Add the demo login and example parts (optional).

   ```sh
   npm run seed
   ```

6. Start the server and the client together.

   ```sh
   npm run dev
   ```

7. Open the `Local:` address shown in the terminal, usually http://localhost:5173, and log in with `manager@demo.com` and `password123`. If you skipped step 5, create an account. The first account becomes the manager, and later ones are staff.

Press Ctrl+C to stop.

### If something goes wrong

After any fix below, press Ctrl+C and run `npm run dev` again.

| Message | Fix |
| --- | --- |
| `MONGO_URI or JWT_SECRET is missing` | Do step 3 again. |
| `connect ECONNREFUSED 127.0.0.1:27017` | MongoDB is not running. Start it, or use Atlas. |
| Any other connection error with an Atlas address | In Atlas, add your IP address under Network Access, and check the username and password in `MONGO_URI`. |
| `npm` is blocked in PowerShell: "running scripts is disabled" | Use the Command Prompt or Git Bash. |
| `EADDRINUSE` | Another program uses port 8000. Close it, or change `PORT` in `server/.env` and the proxy address in `client/vite.config.js`. |
| `Found another Vite dev process` | The app is already running in another terminal. Use that one, or stop it first. |
| `Cannot reach the server` in the browser | Look at the terminal for the server's error. |

## Tests

```sh
npm test
```

The tests call the real API and need MongoDB running. They use their own database, `parts-stock-test`, and clear only that one.

## Folder structure

```
server/
  config/        MongoDB connection
  models/        User, Part, Movement
  controllers/   what each route does
  middleware/    login check, role check, error handling
  routes/        /api/auth, /api/parts, /api/movements
  tests/         API tests
client/src/
  store/         Redux Toolkit slices
  pages/         Login, Dashboard, Parts, PartDetails, History
  components/    forms, lists and layout
```

## API

| Method | Path | Who | What |
| --- | --- | --- | --- |
| POST | `/api/auth/register`, `/login`, `/logout` | Anyone | Account and session |
| GET | `/api/auth/me` | Anyone | The logged-in user, or null |
| GET | `/api/parts?search=&category=&stock=low` | Logged in | List and filter parts |
| GET | `/api/parts/summary` | Logged in | Dashboard numbers |
| GET | `/api/parts/:id` | Logged in | One part |
| POST, PUT, DELETE | `/api/parts`, `/api/parts/:id` | Manager | Change the catalogue |
| GET | `/api/movements?part=&type=` | Logged in | Latest 100 changes |
| POST | `/api/movements` | Logged in | Record received, sold or used |

## How the count stays correct

- **Quantity changes only through a movement.** Editing a part ignores any quantity sent with it.
- **Selling is one atomic update.** `findOneAndUpdate` matches the part only if it still has enough stock and lowers the quantity in the same step. If ten people sell the last 3 parts at once, exactly 3 succeed.
- **A failed history entry is undone.** If the movement cannot be saved, the quantity is put back. A MongoDB transaction would also cover the server crashing between the two writes, but it needs a replica set, which a default local install does not have.
