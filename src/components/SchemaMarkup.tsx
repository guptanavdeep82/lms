function schemaJson(value?: string | null) {
  const raw = value?.trim();
  if (!raw) return null;

  const scriptMatch = raw.match(/<script[^>]*>([\s\S]*?)<\/script>/i);
  const json = (scriptMatch?.[1] ?? raw).trim();

  try {
    return JSON.stringify(JSON.parse(json));
  } catch {
    return null;
  }
}

export function SchemaMarkup({ value }: { value?: string | null }) {
  const json = schemaJson(value);
  if (!json) return null;

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
