const GOOGLE_MAP_HOSTS = new Set([
  "google.com",
  "www.google.com",
  "maps.google.com",
  "maps.app.goo.gl",
  "goo.gl",
]);

export function isGoogleMapsUrl(value: string) {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return false;
    if (!GOOGLE_MAP_HOSTS.has(url.hostname)) return false;
    return url.hostname !== "goo.gl" || /^\/maps(?:\/|$)/.test(url.pathname);
  } catch {
    return false;
  }
}

export function getGoogleMapsEmbedUrl(mapUrl: string, searchQuery: string) {
  if (isGoogleMapsUrl(mapUrl)) {
    const url = new URL(mapUrl);
    if (url.hostname === "www.google.com" && url.pathname === "/maps/embed") {
      return url.toString();
    }

    const query = url.searchParams.get("q") ?? url.searchParams.get("query");
    const pathLocation = url.pathname.match(/\/maps\/(?:place|search)\/([^/]+)/)?.[1];
    const coordinates =
      url.href.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/) ??
      url.href.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/);
    const location = query
      ? query
      : pathLocation
        ? decodePathLocation(pathLocation)
        : coordinates
          ? `${coordinates[1]},${coordinates[2]}`
          : searchQuery;

    if (location) {
      return `https://www.google.com/maps?q=${encodeURIComponent(location)}&output=embed`;
    }
  }

  return searchQuery
    ? `https://www.google.com/maps?q=${encodeURIComponent(searchQuery)}&output=embed`
    : "";
}

function decodePathLocation(value: string) {
  try {
    return decodeURIComponent(value.replace(/\+/g, " "));
  } catch {
    return value;
  }
}

export function getGoogleMapsDirectionsUrl(mapUrl: string, searchQuery: string) {
  if (isGoogleMapsUrl(mapUrl)) return mapUrl;
  return searchQuery
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(searchQuery)}`
    : "";
}
