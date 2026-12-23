/**
 * Results stay on the page while the form is edited, so say that they belong to the earlier inputs.
 * The tool writes a new result when it runs again, which also removes the note.
 */
export function markStaleOnEdit(form: HTMLElement | null, result: HTMLElement | null): void {
  if (!form || !result) return;
  const placeholder = result.innerHTML;
  // Capture first: tools that recalculate on every keystroke then clear the note themselves.
  form.addEventListener('input', () => {
    if (result.innerHTML === placeholder || result.querySelector('.stale-note')) return;
    const note = document.createElement('p');
    note.className = 'stale-note';
    note.textContent = document.documentElement.lang.startsWith('en')
      ? 'You changed the inputs. The result below is from before the change, so run it again.'
      : '條件已更改，下面仍是更改前的結果，請再按一次計算。';
    result.prepend(note);
  }, true);
}
