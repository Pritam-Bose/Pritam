// One memoised call per page load: the route guard and every studio page share it.
let pending = null;

export function loadStudio() {
  if (!pending) {
    pending = fetch('/api/studio', { cache: 'no-store' })
      .then((res) => res.json())
      .catch(() => ({ ok: false }))
      .then((data) => {
        if (!data.ok) pending = null;
        return data;
      });
  }
  return pending;
}