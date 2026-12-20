// Turns AI output into plain text, so markdown symbols such as **, *, #, or
// separator lines never reach the user. Used on every AI reply before it is
// sent to the browser.
export function stripMarkdown(text: string): string {
  return text
    .replace(/^\s*[-*_]{3,}\s*$/gm, "") // --- separator lines
    .replace(/^\s{0,3}#{1,6}\s+/gm, "") // # headings
    .replace(/^\s*[*-]\s+/gm, "• ") // * or - bullets
    .replace(/\*\*(.+?)\*\*/gs, "$1") // **bold**
    .replace(/__(.+?)__/gs, "$1") // __bold__
    .replace(/\*(\S(?:.*?\S)?)\*/g, "$1") // *italic*
    .replace(/\*\*/g, "") // stray **
    .replace(/\n{3,}/g, "\n\n") // collapse blank lines left behind
    .trim();
}
