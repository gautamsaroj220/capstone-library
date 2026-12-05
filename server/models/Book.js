const mongoose = require("mongoose");

// One library book
const bookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    author: { type: String, required: true, trim: true },
    publisher: { type: String, required: true, trim: true },
    isbn: { type: String, required: true, trim: true, unique: true },
    status: {
      type: String,
      enum: ["available", "checked out"],
      default: "available",
    },
    checkedOutBy: { type: String, default: "", trim: true },
    dueDate: { type: Date, default: null },
  },
  {
    // Send "id" instead of "_id" and drop "__v" in JSON responses
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (doc, ret) => {
        delete ret._id;
        return ret;
      },
    },
  },
);

module.exports = mongoose.model("Book", bookSchema);
