import type { Attachment } from 'svelte/attachments';

/** Grows a textarea with its content. Re-measures when `value()` changes. */
export function autosize(value: () => unknown): Attachment<HTMLTextAreaElement> {
  return (node) => {
    value();
    let width = 0;
    const fit = () => {
      node.style.height = 'auto';
      node.style.height = `${node.scrollHeight + node.offsetHeight - node.clientHeight}px`;
    };
    fit();
    node.addEventListener('input', fit);
    const ro = new ResizeObserver(([e]) => {
      if (e.contentRect.width !== width) {
        width = e.contentRect.width;
        fit();
      }
    });
    ro.observe(node);
    return () => {
      node.removeEventListener('input', fit);
      ro.disconnect();
    };
  };
}
