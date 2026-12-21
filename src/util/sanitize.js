import DOMPurify from "dompurify";

// Sanitise backend/CMS HTML before it is rendered with dangerouslySetInnerHTML.
// The html profile keeps normal formatting markup and strips <script>, event
// handlers, javascript: URLs, <iframe>, <svg> and <math>.
export function sanitizeHtml(html) {
  if (typeof html !== "string" || html === "") return "";
  return DOMPurify.sanitize(html, { USE_PROFILES: { html: true } });
}

// Convenience for JSX: <p dangerouslySetInnerHTML={safeHtml(x)} />
export const safeHtml = html => ({ __html: sanitizeHtml(html) });
