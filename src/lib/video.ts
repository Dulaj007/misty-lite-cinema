/** Convert a YouTube / Vimeo page URL to an embeddable URL; direct video files pass through. */
export function parseVideo(url: string): { kind: "iframe" | "file"; src: string } {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, "");
    if (host === "youtu.be") {
      return {
        kind: "iframe",
        src: `https://www.youtube-nocookie.com/embed/${u.pathname.slice(1)}?autoplay=1&rel=0`,
      };
    }
    if (host.endsWith("youtube.com")) {
      const id = u.searchParams.get("v") ?? u.pathname.split("/").pop();
      return {
        kind: "iframe",
        src: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`,
      };
    }
    if (host === "vimeo.com") {
      return {
        kind: "iframe",
        src: `https://player.vimeo.com/video/${u.pathname.split("/").pop()}?autoplay=1`,
      };
    }
  } catch {
    /* fall through to file */
  }
  return { kind: "file", src: url };
}
