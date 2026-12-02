# Book Tracking App

Angular 19 frontend with an Express, MongoDB and Mongoose API.

## Local requirements

- Node.js 20 or newer
- MongoDB running locally, or a MongoDB Atlas connection string

## Install

```bash
npm install
cp .env.example .env
```

Do not commit `.env`; it may contain database credentials.

## Run locally

Start the API:

```bash
npm run start:api
```

Start Angular in another terminal:

```bash
npm start
```

Open `http://localhost:4200`.

The development build uses `http://localhost:3000/api`. The production environment uses `/api`, which works when the API and Angular build are served from the same host. If Angular is deployed separately, change `src/environments/environment.ts` to the public HTTPS API URL before building.

## API routes

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/api/books` | List books |
| POST | `/api/books` | Create a book |
| PUT | `/api/books/:id` | Update one book |
| DELETE | `/api/books/:id` | Delete one book |

Example request:

```bash
curl -X POST http://localhost:3000/api/books \
  -H "Content-Type: application/json" \
  -d '{"title":"Clean Code","description":"Software craftsmanship"}'
```

## Production demonstration

For a public portfolio demo, deploy the Express API to a Node-compatible host, use MongoDB Atlas for the database, configure `MONGODB_URI`, `CLIENT_ORIGIN`, and `PORT` as server environment variables, then build Angular with the public API URL. Never expose MongoDB credentials in Angular environment files.

Before publishing, verify the four book routes, CORS, the Atlas IP access list, and the frontend production URL.
