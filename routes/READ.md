# Event Ticketing System API

A beginner-friendly REST API built with Node.js and Express.js. It manages users, events and tickets using data loaded from `db.json`.

## Features

- Full CRUD (Create, Read, Update and Delete) for users, events and tickets.
- Separate route and controller files.
- Required-field and data-type validation.
- Ticket bookings must reference an existing user and event.
- Ticket status must be `booked` or `cancelled`.
- Prevents bookings that exceed an event's capacity.
- Changes are stored in server memory only. The original `db.json` is never modified.

## Requirements

Install Node.js (which includes npm) on your computer. You can check your installation with:

```bash
node -v
npm -v
```

## How to run the project

1. Download or clone this repository.
2. Open the project folder in VS Code.
3. Open the terminal inside that folder.
4. Install the dependencies:

```bash
npm install
```

5. Start the server:

```bash
npm start
```

You should see:

```text
Server is running at http://localhost:3000
```

The API base URL is `http://localhost:3000`.

To automatically restart the server while developing, run:

```bash
npm run dev
```

## API endpoints

All endpoints use the base URL `http://localhost:3000`.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/users` | Get all users |
| GET | `/api/users/:id` | Get one user |
| POST | `/api/users` | Add a user |
| PUT | `/api/users/:id` | Update a user |
| DELETE | `/api/users/:id` | Delete a user |
| GET | `/api/events` | Get all events |
| GET | `/api/events/:id` | Get one event |
| POST | `/api/events` | Add an event |
| PUT | `/api/events/:id` | Update an event |
| DELETE | `/api/events/:id` | Delete an event |
| GET | `/api/tickets` | Get all tickets |
| GET | `/api/tickets/:id` | Get one ticket |
| POST | `/api/tickets` | Add a ticket |
| PUT | `/api/tickets/:id` | Update a ticket |
| DELETE | `/api/tickets/:id` | Delete a ticket |

## Example request bodies

For POST and PUT requests, choose **Body → raw → JSON** in Postman.

### Create a user

`POST /api/users`

```json
{
  "name": "Carol Njeri",
  "email": "carol@example.com"
}
```

### Create an event

`POST /api/events`

```json
{
  "title": "Coding Meetup",
  "venue": "Nyeri",
  "date": "2027-03-10",
  "price": 500,
  "capacity": 30
}
```

### Create a ticket

`POST /api/tickets`

```json
{
  "userId": 1,
  "eventId": 1,
  "quantity": 2,
  "status": "booked"
}
```

The `userId` and `eventId` must match records that already exist. The status must be `booked` or `cancelled`.

### Update a ticket

`PUT /api/tickets/1`

```json
{
  "userId": 1,
  "eventId": 1,
  "quantity": 3,
  "status": "booked"
}
```

PUT requests require all fields for the selected resource.

## Testing with Postman

1. Start the server using `npm start`.
2. Open Postman and create a new HTTP request.
3. Select a method such as GET, POST, PUT or DELETE.
4. Enter the endpoint URL from the table above.
5. For POST and PUT, select **Body → raw → JSON** and enter the appropriate example body.
6. Click **Send**.
7. Check the response body and status code.

Test all 15 endpoints. Also test invalid cases:

- Request a record using an ID that does not exist (expect `404`).
- Send a POST request without required fields (expect `400`).
- Create a ticket using a nonexistent `userId` or `eventId` (expect `400`).
- Try booking more tickets than the event has available (expect `400`).
- Create a record successfully (expect `201`).
- Retrieve, update and delete existing records (expect `200`).

## Status codes

| Code | Meaning | Used when |
|---|---|---|
| 200 | OK | Reading, updating or deleting successfully |
| 201 | Created | Creating a record successfully |
| 400 | Bad Request | Missing/invalid fields or invalid booking |
| 404 | Not Found | The requested record or route does not exist |

## Important: data is not permanently saved

The server reads `db.json` when it starts. API requests change the in-memory JavaScript object, not the file.

For example:

1. Start the server.
2. Add a user using Postman.
3. The new user appears in GET `/api/users`.
4. Stop and restart the server.
5. The new user is gone because the server has loaded the original `db.json` again.

This is intentional and follows the assignment requirement.

## Project structure

```text
event-ticketing-system/
├── controllers/
│   ├── userController.js
│   ├── eventController.js
│   └── ticketController.js
├── routes/
│   ├── userRoutes.js
│   ├── eventRoutes.js
│   └── ticketRoutes.js
├── db.json
├── server.js
├── package.json
├── .gitignore
└── README.md
```

## Uploading to GitHub

Do not upload `node_modules`.

Run these commands in the project folder:

```bash
git init
git add .
git commit -m "Build Event Ticketing System API"
git branch -M main
git remote add origin YOUR_GITHUB_REPOSITORY_URL
git push -u origin main
```

Replace `YOUR_GITHUB_REPOSITORY_URL` with the URL of your own GitHub repository.

## Notes

- This project uses an in-memory database loaded from `db.json`; it is not a permanent database.
- The sample `db.json` contains example records. If your assignment provided a different `db.json`, use that original file and preserve its structure.
- User and event deletion also deletes related tickets to avoid tickets pointing to records that no longer exist.