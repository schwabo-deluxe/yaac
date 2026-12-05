/**
 * Documentation pages of the block types ("?" in the block dialog). The integration renders them on
 * request at ``/yaac_doc/<lang>/<type>`` (``doc_view.py``; the dev server does the same), in the
 * language of the panel. Block types of the user (``USER:<id>``) have no page: their text is the
 * description they were saved with, shown in the dialog.
 */

import { lang, type Lang } from "../i18n";
import { isInstance } from "./block-types";

export const DOC_BASE = "/yaac_doc";

/** Does the block type have a documentation page (every library block does; user types do not)? */
export function hasDoc(type: string): boolean {
  return !isInstance(type);
}

/** URL of the page of ``type`` in ``language`` (default: the panel's), ``null`` without a page. */
export function docUrl(type: string, language: Lang = lang()): string | null {
  return hasDoc(type) ? `${DOC_BASE}/${language}/${encodeURIComponent(type)}` : null;
}

/** URL of the block index in ``language``. */
export function docIndexUrl(language: Lang = lang()): string {
  return `${DOC_BASE}/${language}/`;
}

/** Opens the page of ``type`` in a new browser tab; false when the type has none. */
export function openDoc(type: string, open: (url: string, target: string, features: string) => unknown = (u, t, f) => window.open(u, t, f)): boolean {
  const url = docUrl(type);
  if (!url) return false;
  open(url, "_blank", "noopener");
  return true;
}
