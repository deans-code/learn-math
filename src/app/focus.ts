/**
 * Use as a ref to move focus to a new screen or panel when it appears, so keyboard and
 * screen reader users are not left behind. It has a stable identity, so it runs on mount only.
 */
export const takeFocus = (element: HTMLElement | null) => element?.focus({ preventScroll: true });
