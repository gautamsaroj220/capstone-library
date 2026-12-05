import { useCallback, useEffect, useState } from "react";
import BookList from "./components/BookList.jsx";
import { listBooks, checkOutBook, checkInBook } from "./api.js";
import { formatDueDate } from "./dates.js";

export default function App() {
  const [tab, setTab] = useState("available"); // "available" or "checked-out"
  const [available, setAvailable] = useState([]);
  const [checkedOut, setCheckedOut] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [message, setMessage] = useState(null); // { type: "success" | "error", text }
  const [openFormId, setOpenFormId] = useState(null);
  const [busyId, setBusyId] = useState(null);

  // Load both lists from the server
  const refresh = useCallback(async () => {
    try {
      const [avail, out] = await Promise.all([
        listBooks("available"),
        listBooks("checked-out"),
      ]);
      setAvailable(avail);
      setCheckedOut(out);
      setLoadError("");
    } catch (err) {
      setLoadError(`Could not load books: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  function switchTab(next) {
    setTab(next);
    setOpenFormId(null);
    setMessage(null);
  }

  async function handleCheckOut(book, name, dueDate) {
    setBusyId(book.id);
    setMessage(null);
    try {
      const updated = await checkOutBook(book.id, name, dueDate);
      setMessage({
        type: "success",
        text: `"${updated.title}" checked out to ${updated.checkedOutBy}, due ${formatDueDate(updated.dueDate)}.`,
      });
      setOpenFormId(null);
    } catch (err) {
      setMessage({ type: "error", text: `Could not check out "${book.title}": ${err.message}` });
    } finally {
      setBusyId(null);
      refresh();
    }
  }

  async function handleCheckIn(book) {
    setBusyId(book.id);
    setMessage(null);
    try {
      const updated = await checkInBook(book.id);
      setMessage({ type: "success", text: `"${updated.title}" checked in. It is available again.` });
    } catch (err) {
      setMessage({ type: "error", text: `Could not check in "${book.title}": ${err.message}` });
    } finally {
      setBusyId(null);
      refresh();
    }
  }

  const books = tab === "available" ? available : checkedOut;

  return (
    <div className="page">
      <header>
        <h1>Library</h1>
        <p className="tagline">Check books out and back in.</p>
      </header>

      <nav className="tabs" role="tablist">
        <button
          role="tab"
          aria-selected={tab === "available"}
          className={tab === "available" ? "tab active" : "tab"}
          onClick={() => switchTab("available")}
        >
          Available <span className="count">{available.length}</span>
        </button>
        <button
          role="tab"
          aria-selected={tab === "checked-out"}
          className={tab === "checked-out" ? "tab active" : "tab"}
          onClick={() => switchTab("checked-out")}
        >
          Checked out <span className="count">{checkedOut.length}</span>
        </button>
      </nav>

      {message && (
        <p className={`notice ${message.type}`} role="status">
          {message.text}
        </p>
      )}

      <main className="panel">
        {loading ? (
          <p className="empty">Loading books…</p>
        ) : loadError ? (
          <div className="notice error">
            <p>{loadError}</p>
            <button onClick={refresh}>Try again</button>
          </div>
        ) : (
          <BookList
            books={books}
            mode={tab}
            openFormId={openFormId}
            busyId={busyId}
            onOpenForm={(id) => {
              setOpenFormId(id);
              setMessage(null);
            }}
            onCloseForm={() => setOpenFormId(null)}
            onCheckOut={handleCheckOut}
            onCheckIn={handleCheckIn}
          />
        )}
      </main>

      <footer>CS3320 Capstone · MongoDB, Express, React, Node</footer>
    </div>
  );
}
