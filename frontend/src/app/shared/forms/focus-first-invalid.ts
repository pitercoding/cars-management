/**
 * Moves the keyboard focus to the first invalid field after a failed submit, so
 * keyboard and screen reader users land on the problem.
 *
 * The invalid state reaches the DOM only after Angular runs change detection, which
 * happens after the submit handler (and, with event coalescing, possibly a frame
 * later). So this retries on each animation frame until the field is marked.
 */
export function focusFirstInvalid(): void {
  const maxFrames = 10;
  let frames = 0;

  const tryToFocus = () => {
    const invalid = document.querySelector<HTMLElement>('form .is-invalid');
    if (invalid) {
      invalid.focus();
    } else if (++frames < maxFrames) {
      requestAnimationFrame(tryToFocus);
    }
  };

  requestAnimationFrame(tryToFocus);
}
