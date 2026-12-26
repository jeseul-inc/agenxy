import type { PointerEvent } from 'react';

// Touch and keyboard keep native details behaviour. A mouse preview is not a click.
export const questionPreview = {
  onPointerEnter({ currentTarget: item, pointerType }: PointerEvent<HTMLDetailsElement>) {
    if (pointerType !== 'mouse' || item.open) return;
    item.dataset.preview = 'true';
    item.open = true;
  },
  onPointerLeave({ currentTarget: item }: PointerEvent<HTMLDetailsElement>) {
    if (!item.dataset.preview) return;
    delete item.dataset.preview;
    item.open = false;
  },
};
