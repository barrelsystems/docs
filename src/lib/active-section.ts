interface SectionPosition {
  id: string;
  top: number;
}

export function activeSection({
  sections,
  readingLine,
  viewportHeight,
  atBottom,
  requestedId,
}: {
  sections: SectionPosition[];
  readingLine: number;
  viewportHeight: number;
  atBottom: boolean;
  requestedId?: string | undefined;
}) {
  const requested = sections.find((section) => section.id === requestedId);

  // Near the end, a requested heading can be visible without reaching the reading line.
  if (atBottom && requested && requested.top >= 0 && requested.top < viewportHeight) {
    return requested.id;
  }

  if (atBottom) return sections.at(-1)?.id;

  return sections.filter((section) => section.top <= readingLine).at(-1)?.id ?? sections[0]?.id;
}
