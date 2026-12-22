interface JsonLdProps {
  data: Record<string, unknown>;
  /** Optional stable id for testing and inspection. */
  id?: string;
}

/**
 * Renders a schema.org JSON-LD block. `<` is escaped so a string value can
 * never close the script element early.
 */
export function JsonLd({ data, id }: JsonLdProps) {
  return (
    <script
      id={id}
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
