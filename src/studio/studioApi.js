// The studio session is a token held in this module's memory only: a reload, a
// fresh tab or leaving studio throws it away, so the passcode is asked again.
let token = null;
let pending = null;

export function setStudioToken(value) {
  token = value;
}

export function clearStudio() {
  token = null;
  pending = null;
}

// One memoised call per page load: the route guard and every studio page share it.
export function loadStudio() {
  if (!pending) {
    pending = fetch('/api/studio', {
      cache: 'no-store',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((res) => res.json())
      .catch(() => ({ ok: false }))
      .then((data) => {
        if (!data.ok) pending = null;
        return data;
      });
  }
  return pending;
}
