let last: { x: number; y: number; at: number; element: Element | null } | null = null;

export function notePress(event: PointerEvent) {
  last = { x: event.clientX, y: event.clientY, at: Date.now(), element: (event.target as Element).closest?.("button, a, label, li") ?? null };
}

/** Where the person last pressed, if that was a moment ago. New things grow from there. */
export const pressedAt = () => (last && Date.now() - last.at < 1_500 ? last : null);

/** The middle of what was pressed */
export function pressedMiddle() {
  const box = pressedAt()?.element?.isConnected ? pressedAt()!.element!.getBoundingClientRect() : null;
  return box && { x: box.left + box.width / 2, y: box.top + box.height / 2 };
}
