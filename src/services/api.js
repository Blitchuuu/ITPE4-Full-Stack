const API_BASE = "/api";

// helper used by all API calls; wraps fetch with JSON handling
// and provides clearer error messages when the backend is down
async function apiRequest(endpoint, options = {}) {
  const config = {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  };

  const response = await fetch(`${API_BASE}${endpoint}`, config);

  // read text first so we can handle empty bodies
  const text = await response.text();

  // if the body was empty we can't call response.json()
  if (!text) {
    if (!response.ok) {
      throw new Error(
        `Request failed with status ${response.status} ${response.statusText}`
      );
    }
    // successful but no data (e.g. DELETE returns 204)
    return null;
  }

  let data;
  try {
    data = JSON.parse(text);
  } catch (err) {
    // invalid JSON received
    throw new Error(
      `Failed to parse server response: ${err.message}`
    );
  }

  if (!response.ok) {
    throw new Error(data.error || "Something went wrong");
  }

  return data;
}

export const getTasks = () =>
  apiRequest('/tasks');

export const createTask = (title) =>
  apiRequest('/tasks', {
    method: 'POST',
    body: JSON.stringify({ title }),
  });

export const updateTask = (id, updates) =>
  apiRequest(`/tasks/${id}`, {
    method: 'PUT',
    body: JSON.stringify(updates),
  });

export const deleteTask = (id) =>
  apiRequest(`/tasks/${id}`, { method: 'DELETE' });