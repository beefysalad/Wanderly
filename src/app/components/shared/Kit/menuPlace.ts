const GAP = 8;
const EDGE = 12;

interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

interface Size {
  width: number;
  height: number;
}

/** Where a menu opens: under its button, lined up with the nearer side, and above it when there's no room below. */
export function menuPlace(button: Box, menu: Size, screen: Size): { left: number; top: number } {
  const onRight = (button.left + button.right) / 2 > screen.width / 2;
  const left = onRight ? button.right - menu.width : button.left;
  const below = button.bottom + GAP;
  const above = button.top - GAP - menu.height;
  const top = below + menu.height > screen.height - EDGE && above >= EDGE ? above : below;
  return { left: Math.max(EDGE, Math.min(left, screen.width - menu.width - EDGE)), top };
}
