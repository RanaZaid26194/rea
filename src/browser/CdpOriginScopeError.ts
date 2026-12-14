import { BrowserObservationError } from "../domain/browserObservationError.js";
import type { BrowserObservationOperation } from "../domain/browserObservationErrors.js";
import { sanitizeBrowserUrl } from "../domain/browserObservation.js";
import { isLowSurrogate } from "../kernel/hasUnpairedSurrogate.js";

const OUTSIDE_SCOPE =
  "The current document is outside the permitted HTTP(S) origin scope.";
/** Identify the refused document without carrying a data: URL's whole payload. */
const MAXIMUM_REPORTED_DOCUMENT_URL_CHARS = 512;

const boundedDocumentUrl = (url: string): string => {
  if (url.length <= MAXIMUM_REPORTED_DOCUMENT_URL_CHARS) return url;
  let end = MAXIMUM_REPORTED_DOCUMENT_URL_CHARS;
  if (isLowSurrogate(url.charCodeAt(end))) end -= 1;
  return `${url.slice(0, end)}…`;
};

/** Name the refused document after the sanitizer removed its userinfo. */
const outsideScopeDetail = (observedUrl: string | undefined): string =>
  observedUrl === undefined
    ? OUTSIDE_SCOPE
    : `The current document is outside the permitted HTTP(S) origin scope; the browser reported ${JSON.stringify(boundedDocumentUrl(sanitizeBrowserUrl(observedUrl).url))}.`;

/** Use only after a CDP document is known to be outside its HTTP(S) scope. */
export const cdpOriginScopeRefusal = (
  operation: BrowserObservationOperation,
  options?: {
    readonly cause?: unknown;
    readonly detail?: string;
    /** The document URL the browser reported, before sanitizing. */
    readonly observedUrl?: string | undefined;
  },
): BrowserObservationError =>
  new BrowserObservationError(operation, "target_not_allowed", {
    ...(options?.cause === undefined ? {} : { cause: options.cause }),
    detail: options?.detail ?? outsideScopeDetail(options?.observedUrl),
    remediationAction:
      "Select a document within allowed_origins, or explicitly adjust allowed_origins if that document is intended, then retry.",
  });
