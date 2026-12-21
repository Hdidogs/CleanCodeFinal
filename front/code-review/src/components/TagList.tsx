interface TagListProps {
  tags?: readonly string[];
  onTagClick?: (tag: string) => void;
}

export function TagList({ tags = [], onTagClick }: TagListProps) {
  if (tags.length === 0) {
    return null;
  }
  return (
    <ul className="tag-list" aria-label="Tags">
      {tags.map((tag) => (
        <li key={tag} className="tag-list__tag">
          {onTagClick ? (
            <button
              type="button"
              className="tag-list__button"
              onClick={() => onTagClick(tag)}
            >
              {tag}
            </button>
          ) : (
            tag
          )}
        </li>
      ))}
    </ul>
  );
}
