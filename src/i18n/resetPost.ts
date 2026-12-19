export function postBody(text: string) {
  const body = text.trim();
  if ((body.startsWith('“') && body.endsWith('”')) ||
      (body.length >= 2 && body.startsWith('"') && body.endsWith('"'))) {
    return body.slice(1, -1).trim();
  }
  return body;
}
