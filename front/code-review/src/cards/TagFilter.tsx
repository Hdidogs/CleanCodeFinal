interface TagFilterProps {
  availableTags: readonly string[];
  selectedTags: readonly string[];
  onChange: (tags: string[]) => void;
}

export function TagFilter({
  availableTags,
  selectedTags,
  onChange,
}: TagFilterProps) {
  if (availableTags.length === 0) {
    return null;
  }

  function toggle(tag: string) {
    onChange(
      selectedTags.includes(tag)
        ? selectedTags.filter((candidate) => candidate !== tag)
        : [...selectedTags, tag],
    );
  }

  return (
    <div className="tag-filter" role="group" aria-label="Filtrer par tags">
      {availableTags.map((tag) => (
        <button
          key={tag}
          type="button"
          className="tag-filter__tag"
          aria-pressed={selectedTags.includes(tag)}
          onClick={() => toggle(tag)}
        >
          {tag}
        </button>
      ))}
      {selectedTags.length > 0 && (
        <button type="button" onClick={() => onChange([])}>
          Réinitialiser le filtre
        </button>
      )}
    </div>
  );
}
