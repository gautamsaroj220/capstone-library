import { useState } from "react";
import { dateInDays } from "../dates.js";

// Form shown under a book to check it out
export default function CheckoutForm({ book, onSubmit, onCancel, busy }) {
  const [name, setName] = useState("");
  const [dueDate, setDueDate] = useState(dateInDays(14));

  function handleSubmit(e) {
    e.preventDefault();
    onSubmit(name.trim(), dueDate);
  }

  return (
    <form className="checkout-form" onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor={`name-${book.id}`}>Checked out by</label>
        <input
          id={`name-${book.id}`}
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={100}
          required
          autoFocus
        />
      </div>
      <div className="field">
        <label htmlFor={`due-${book.id}`}>Due date</label>
        <input
          id={`due-${book.id}`}
          type="date"
          value={dueDate}
          min={dateInDays(0)}
          onChange={(e) => setDueDate(e.target.value)}
          required
        />
      </div>
      <div className="form-buttons">
        <button type="submit" className="primary" disabled={busy || !name.trim()}>
          {busy ? "Checking out…" : "Confirm check out"}
        </button>
        <button type="button" onClick={onCancel} disabled={busy}>
          Cancel
        </button>
      </div>
    </form>
  );
}
