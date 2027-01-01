// Reordering list items by touch. Sveltia reorders with the browser's drag and drop, which a finger doesn't start, so a
// finger on an item's handle sends Sveltia the same drag events: it makes room as the item passes the others, scrolls the
// form near its edges and saves the order, as with a mouse. Here the item only follows the finger.
const settle = { duration: 200, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' };
let dragging = false;

document.addEventListener(
  'pointerdown',
  (event) => {
    const handle = (event.target as Element).closest<HTMLElement>('.item > .header .drag-handle:not(:disabled)');
    const item = handle?.closest<HTMLElement>('.item');
    const list = item?.closest('.item-list');
    if (event.pointerType === 'mouse' || !handle || !item || !list) return;
    // Sveltia would make the item draggable, and a long press would then start the browser's own drag.
    event.stopImmediatePropagation();
    if (dragging) return;
    dragging = true;

    const { pointerId } = event;
    const grabbedAt = event.clientY - item.getBoundingClientRect().top;
    let clientY = event.clientY;
    let offset = 0;
    let frame = 0;
    const send = (type: string, target: EventTarget, y = clientY) => target.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, clientY: y }));
    const nearest = (y: number) => {
      const distance = (row: Element) => {
        const { top, bottom } = row.getBoundingClientRect();
        return Math.max(top - y, y - bottom, 0);
      };
      return [...list.children].reduce((best, row) => (distance(row) < distance(best) ? row : best));
    };
    // Every frame, not only as the finger moves: the form may be scrolling under it, or the item's place sliding.
    const follow = () => {
      // The item's middle decides its place, as an open item is tall and its handle at the top; the finger, the scrolling.
      const middle = clientY - grabbedAt + item.offsetHeight / 2;
      send('dragover', nearest(middle), middle);
      send('dragover', document);
      offset += clientY - grabbedAt - item.getBoundingClientRect().top;
      item.style.translate = `0 ${offset}px`;
      frame = requestAnimationFrame(follow);
    };
    const move = (event: PointerEvent) => {
      if (event.pointerId === pointerId) clientY = event.clientY;
    };
    const end = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return;
      cancelAnimationFrame(frame);
      listening.abort();
      // Sveltia focuses the handle after a move, for the keyboard: no ring until a key is pressed.
      handle.dataset.touched = '';
      addEventListener('keydown', () => delete handle.dataset.touched, { once: true, capture: true });
      send(event.type === 'pointerup' ? 'drop' : 'dragend', event.type === 'pointerup' ? list : item);
      item.style.translate = '';
      delete item.dataset.lifted;
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) item.animate({ translate: [`0 ${offset}px`, '0 0'] }, settle);
      dragging = false;
    };
    const listening = new AbortController();
    const { signal } = listening;
    addEventListener('pointermove', move, { signal });
    addEventListener('pointerup', end, { signal });
    addEventListener('pointercancel', end, { signal });

    item.dataset.lifted = '';
    send('dragstart', item);
    frame = requestAnimationFrame(follow);
  },
  true,
);
