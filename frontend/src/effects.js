/** Gives every element with class "tilt" a 3D perspective tilt and a light sheen that follows the pointer. */
export function initTilt() {
  const set = (el, k, v) => el.style.setProperty(k, v);
  document.addEventListener('pointermove', (e) => {
    const el = e.target.closest && e.target.closest('.tilt');
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    set(el, '--rx', `${(-y * 12).toFixed(2)}deg`);
    set(el, '--ry', `${(x * 14).toFixed(2)}deg`);
    set(el, '--mx', `${((x + 0.5) * 100).toFixed(1)}%`);
    set(el, '--my', `${((y + 0.5) * 100).toFixed(1)}%`);
  });
  document.addEventListener('pointerout', (e) => {
    const el = e.target.closest && e.target.closest('.tilt');
    if (el && !el.contains(e.relatedTarget)) { set(el, '--rx', '0deg'); set(el, '--ry', '0deg'); }
  });
}
