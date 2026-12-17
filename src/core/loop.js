export function createLoop({ update, render }) {
  let dirty = true;
  const invalidate = () => {
    dirty = true;
  };
  const frame = () => {
    update();
    if (dirty) {
      dirty = false;
      if (render() === false) dirty = true;
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  return invalidate;
}
