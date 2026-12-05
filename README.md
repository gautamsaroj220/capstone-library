# CS3320 Capstone - Library App

This is my capstone project: a MERN app for keeping track of library books. The books are stored in MongoDB, the Express server has the routes for listing and checking books in and out, and the front end is written in React.

Every book has a title, author, publisher, ISBN, status (available or checked out), who checked it out, and a due date. When the server starts for the first time and the collection is empty, it adds 12 books that are all available.

## What you need

- Node.js 20 or newer
- MongoDB running locally. The connection string is at the top of `server/server.js` and points to `mongodb://127.0.0.1:27017/capstone_library`. If you want to use Atlas instead, just swap in your Atlas connection string there.

## How to run it

First install the packages for the server and the client, then build the React app:

```
cd server
npm ci
cd ../client
npm ci
npm run build
```

Then start the server from the `server` folder:

```
cd ../server
npm start
```

Go to http://localhost:3000 in your browser. Express serves the API and the built React app from the same port, so that's the only address you need.

If you want to edit the React code and see changes right away, leave the server running, open a second terminal in `client`, run `npm run dev`, and use http://localhost:5173 instead.

## Routes

Everything comes back as JSON. Anything sent to the server goes in a query string or a JSON body.

| What it does | Route |
|---|---|
| List available books | `GET /api/books?status=available` |
| List checked-out books | `GET /api/books?status=checked-out` |
| List all books | `GET /api/books` |
| Get one book | `GET /api/books/:id` |
| Check out a book | `PUT /api/books/:id/checkout` with a body like `{ "checkedOutBy": "Homer", "dueDate": "2026-12-20" }` |
| Check in a book | `PUT /api/books/:id/checkin` |

If something goes wrong you get back `{ "error": "..." }`. The status is 400 for bad input, 404 if the book doesn't exist, and 409 if you try to check out a book that's already out (or check in one that's already in).

## Where things are

- `server/server.js` - the Express routes, the MongoDB connection, and the code that adds the starting books
- `server/models/Book.js` - the Mongoose schema for a book
- `server/seedBooks.js` - the 12 books the library starts with
- `client/src/App.jsx` - the main component (the two tabs, messages, and check out / check in)
- `client/src/components/` - `BookList.jsx` and `CheckoutForm.jsx`
- `client/src/api.js` - the fetch calls to the Express routes
