import CheckoutForm from "./CheckoutForm.jsx";
import { formatDueDate, isOverdue } from "../dates.js";

// One list of books. "mode" is "available" or "checked-out" and decides
// which details and buttons each book shows.
export default function BookList({
  books,
  mode,
  openFormId,
  busyId,
  onOpenForm,
  onCloseForm,
  onCheckOut,
  onCheckIn,
}) {
  if (books.length === 0) {
    return (
      <p className="empty">
        {mode === "available"
          ? "No books are available right now."
          : "No books are checked out."}
      </p>
    );
  }

  return (
    <ul className="book-list">
      {books.map((book) => {
        const overdue = mode === "checked-out" && isOverdue(book.dueDate);
        return (
          <li key={book.id} className="book">
            <div className="book-main">
              <div className="book-info">
                <h3>{book.title}</h3>
                <p className="meta">
                  {book.author} · {book.publisher}
                </p>
                <p className="meta">ISBN {book.isbn}</p>
                {mode === "checked-out" && (
                  <p className="loan">
                    Checked out by <strong>{book.checkedOutBy}</strong> · due{" "}
                    <strong>{formatDueDate(book.dueDate)}</strong>
                    {overdue && <span className="badge overdue">Overdue</span>}
                  </p>
                )}
              </div>
              <div className="book-action">
                {mode === "available" && openFormId !== book.id && (
                  <button className="primary" onClick={() => onOpenForm(book.id)}>
                    Check out
                  </button>
                )}
                {mode === "checked-out" && (
                  <button
                    className="primary"
                    onClick={() => onCheckIn(book)}
                    disabled={busyId === book.id}
                  >
                    {busyId === book.id ? "Checking in…" : "Check in"}
                  </button>
                )}
              </div>
            </div>
            {mode === "available" && openFormId === book.id && (
              <CheckoutForm
                book={book}
                busy={busyId === book.id}
                onSubmit={(name, due) => onCheckOut(book, name, due)}
                onCancel={onCloseForm}
              />
            )}
          </li>
        );
      })}
    </ul>
  );
}
