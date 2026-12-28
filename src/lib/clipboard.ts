/** Copy text and report whether it really worked. The Clipboard API is missing
 *  in some in-app browsers and rejects when permission is denied, so callers
 *  must not claim success without checking. */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (typeof navigator === "undefined" || !navigator.clipboard) return false;
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
