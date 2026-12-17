/*
 * Site keyboard shortcuts:
 *   g then h / a / p / c / m → Home / Articles / Projects / Cheatsheets / About
 *   t → toggle light / dark
 *   ? → shortcuts help          Escape → close the open dialog (native to <dialog>)
 * Search (⌘K, Ctrl K, /) is handled by search.ts.
 * Never triggered while the focus is in a text field.
 */
import { toggleTheme } from './appearance';

const dialog = document.querySelector<HTMLDialogElement>('[data-shortcuts-dialog]');
const paths: Record<string, string> = JSON.parse(dialog?.dataset.paths ?? '{}');

const GO: Record<string, string> = { h: 'home', a: 'articles', p: 'projects', c: 'cheatsheets', m: 'about' };
const PENDING_MS = 1200;

let pendingGo = 0; // time of the last "g", 0 if none

const isTyping = (el: Element | null) =>
  el instanceof HTMLElement && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName));

function openHelp(): void {
  if (dialog && !dialog.open) {
    dialog.showModal();
  }
}

document.querySelectorAll('[data-shortcuts-open]').forEach((button) => button.addEventListener('click', openHelp));
dialog?.querySelector('[data-shortcuts-close]')?.addEventListener('click', () => dialog.close());
dialog?.addEventListener('click', (event) => {
  // Click on the backdrop.
  if (event.target === dialog) {
    dialog.close();
  }
});

document.addEventListener('keydown', (event) => {
  if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) {
    return;
  }
  if (isTyping(document.activeElement)) {
    return;
  }

  // Another dialog is open (search…): only Escape counts, handled natively.
  const openDialog = document.querySelector('dialog[open]');
  if (openDialog && openDialog !== dialog) {
    return;
  }

  const key = event.key;

  if (pendingGo && Date.now() - pendingGo < PENDING_MS) {
    pendingGo = 0;
    const section = GO[key.toLowerCase()];
    if (section && paths[section]) {
      event.preventDefault();
      location.assign(paths[section]);
    }
    return;
  }
  pendingGo = 0;

  if (key === '?') {
    event.preventDefault();
    if (dialog?.open) {
      dialog.close();
    } else {
      openHelp();
    }
    return;
  }
  // In the help dialog, only ? and Escape act.
  if (openDialog) {
    return;
  }

  switch (key.toLowerCase()) {
    case 'g':
      pendingGo = Date.now();
      break;
    case 't':
      event.preventDefault();
      toggleTheme();
      break;
  }
});
