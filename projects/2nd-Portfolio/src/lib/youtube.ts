/*
  What this file does:
  Finds the VIDEO ID inside a YouTube link. The id is the 11 letters, digits, "-" and "_" that name a video.
  You paste a normal link in content.ts (music, youtubeUrl) and this file turns it into the id.
  It understands these kinds of links (and a plain id too):
    https://www.youtube.com/watch?v=VIDEO_ID
    https://youtu.be/VIDEO_ID
    https://www.youtube.com/embed/VIDEO_ID
    https://www.youtube.com/shorts/VIDEO_ID
    https://music.youtube.com/watch?v=VIDEO_ID
  If the text is not a YouTube link, it gives back null ("nothing"), so the music player can show a friendly message.
*/

// A video id is exactly 11 characters: letters, digits, "-" or "_".
const ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;

export function getYouTubeId(input: string): string | null {
  const text = input.trim();
  if (text === "") return null;

  // The person pasted only the id.
  if (ID_PATTERN.test(text)) return text;

  // new URL(...) reads a link. It throws an error when the text is not a link, so we use try/catch.
  let url: URL;
  try {
    url = new URL(text);
  } catch {
    return null;
  }

  // Only normal web links. This also blocks things like "javascript:...".
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;

  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  let candidate: string | null = null;

  if (host === "youtu.be") {
    // https://youtu.be/VIDEO_ID  -> the id is the first part of the path
    candidate = url.pathname.split("/")[1] ?? null;
  } else if (host === "youtube.com" || host.endsWith(".youtube.com")) {
    if (url.pathname === "/watch") {
      // https://www.youtube.com/watch?v=VIDEO_ID
      candidate = url.searchParams.get("v");
    } else {
      // https://www.youtube.com/embed/VIDEO_ID (also shorts, live, v)
      const parts = url.pathname.split("/");
      if (["embed", "shorts", "live", "v"].includes(parts[1])) candidate = parts[2] ?? null;
    }
  }

  return candidate !== null && ID_PATTERN.test(candidate) ? candidate : null;
}
