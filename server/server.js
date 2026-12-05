const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const fs = require("fs");
const Book = require("./models/Book");
const seedBooks = require("./seedBooks");

// MongoDB connection string. This database (capstone_library) is used only by
// this capstone project. To use MongoDB Atlas instead, replace this string with
// your Atlas connection string, keeping /capstone_library before the "?".
const MONGO_URI = "mongodb://127.0.0.1:27017/capstone_library";
const PORT = 3000;

const app = express();
app.use(express.json());

// ---------- Helpers ----------

// Status values accepted in the ?status= query string
const STATUS_QUERY = {
  available: "available",
  "checked-out": "checked out",
  checkedout: "checked out",
};

// Today's date as YYYY-MM-DD in the server's local time zone
function todayString() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// Accepts YYYY-MM-DD and returns a Date at midnight UTC, or null if invalid
function parseDueDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) return null;
  return date;
}

// ---------- API routes (all responses are JSON) ----------

// List books.
//   GET /api/books                      all books
//   GET /api/books?status=available     available books
//   GET /api/books?status=checked-out   checked-out books
app.get("/api/books", async (req, res) => {
  const filter = {};
  if (req.query.status !== undefined) {
    const status = STATUS_QUERY[String(req.query.status).toLowerCase()];
    if (!status) {
      return res
        .status(400)
        .json({ error: "status must be 'available' or 'checked-out'" });
    }
    filter.status = status;
  }
  const books = await Book.find(filter).sort({ title: 1 });
  res.json(books);
});

// Get one book
app.get("/api/books/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ error: "Book not found" });
  }
  const book = await Book.findById(req.params.id);
  if (!book) return res.status(404).json({ error: "Book not found" });
  res.json(book);
});

// Check out a book.
//   PUT /api/books/:id/checkout
//   JSON body: { "checkedOutBy": "Homer", "dueDate": "2026-12-20" }
app.put("/api/books/:id/checkout", async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(404).json({ error: "Book not found" });
  }

  const checkedOutBy =
    typeof req.body?.checkedOutBy === "string" ? req.body.checkedOutBy.trim() : "";
  if (!checkedOutBy) {
    return res.status(400).json({ error: "checkedOutBy is required" });
  }
  if (checkedOutBy.length > 100) {
    return res.status(400).json({ error: "checkedOutBy must be 100 characters or fewer" });
  }

  const dueDate = parseDueDate(req.body?.dueDate);
  if (!dueDate) {
    return res.status(400).json({ error: "dueDate must be a valid date (YYYY-MM-DD)" });
  }
  if (req.body.dueDate < todayString()) {
    return res.status(400).json({ error: "dueDate cannot be in the past" });
  }

  // Only update the book if it is still available
  const book = await Book.findOneAndUpdate(
    { _id: id, status: "available" },
    { status: "checked out", checkedOutBy, dueDate },
    { returnDocument: "after", runValidators: true },
  );
  if (book) return res.json(book);

  const exists = await Book.exists({ _id: id });
  if (!exists) return res.status(404).json({ error: "Book not found" });
  res.status(409).json({ error: "Book is already checked out" });
});

// Check in a book.
//   PUT /api/books/:id/checkin
app.put("/api/books/:id/checkin", async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(404).json({ error: "Book not found" });
  }

  // Only update the book if it is currently checked out
  const book = await Book.findOneAndUpdate(
    { _id: id, status: "checked out" },
    { status: "available", checkedOutBy: "", dueDate: null },
    { returnDocument: "after" },
  );
  if (book) return res.json(book);

  const exists = await Book.exists({ _id: id });
  if (!exists) return res.status(404).json({ error: "Book not found" });
  res.status(409).json({ error: "Book is already checked in" });
});

// Unknown API routes
app.use("/api", (req, res) => {
  res.status(404).json({ error: "Not found" });
});

// ---------- React front end ----------
// After "npm run build" in client/, the server also serves the React app,
// so the whole project runs from one address.
const clientDist = path.join(__dirname, "..", "client", "dist");
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get("/{*splat}", (req, res) => {
    res.sendFile(path.join(clientDist, "index.html"));
  });
}

// Errors (bad JSON, database problems) come back as JSON too
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Request body must be valid JSON" });
  }
  console.error(err);
  res.status(500).json({ error: "Server error" });
});

// ---------- Start ----------
async function start() {
  await mongoose.connect(MONGO_URI);
  console.log("Connected to MongoDB");

  // Initialize the collection with the starting books the first time
  if ((await Book.countDocuments()) === 0) {
    await Book.insertMany(seedBooks);
    console.log(`Added ${seedBooks.length} books to the library`);
  }

  app.listen(PORT, () => {
    console.log(`Library server running on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error("Could not start the server:", err.message);
  process.exit(1);
});
