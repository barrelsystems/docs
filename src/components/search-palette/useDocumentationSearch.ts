import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { runClientEffect } from "../../lib/browser";
import { searchDocumentation } from "../../lib/search";

export function useDocumentationSearch({ query, open }: { query: string; open: boolean }) {
  const [settled, setSettled] = useState(query);

  useEffect(() => {
    const timer = setTimeout(() => setSettled(query), 150);

    return () => clearTimeout(timer);
  }, [query]);

  const search = useQuery({
    queryKey: ["docs.search", settled],
    queryFn: ({ signal }) => runClientEffect(searchDocumentation(settled), { signal }),
    enabled: open && Boolean(settled.trim()),
    retry: false,
    staleTime: 60_000,
  });

  return { ...search, changing: settled !== query };
}
