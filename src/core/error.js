export function showError(message, id = 'error') {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = message;
  el.style.display = 'grid';
}
