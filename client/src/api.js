// Calls to the Express server. Every response is JSON.

async function request(url, options = {}) {
  const res = await fetch(url, options);
  let data = null;
  try {
    data = await res.json();
  } catch {
    // no JSON body
  }
  if (!res.ok) {
    throw new Error(data?.error || `Request failed (${res.status})`);
  }
  return data;
}

// status: "available" or "checked-out"
export function listBooks(status) {
  return request(`/api/books?status=${encodeURIComponent(status)}`);
}

export function checkOutBook(id, checkedOutBy, dueDate) {
  return request(`/api/books/${encodeURIComponent(id)}/checkout`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ checkedOutBy, dueDate }),
  });
}

export function checkInBook(id) {
  return request(`/api/books/${encodeURIComponent(id)}/checkin`, {
    method: "PUT",
  });
}
