import { type KeyboardEvent, useState } from "react";

interface TagInputProps {
  tags: readonly string[];
  onChange: (tags: string[]) => void;
}

export function TagInput({ tags, onChange }: TagInputProps) {
  const [draft, setDraft] = useState("");

  function add() {
    const tag = draft.trim();
    setDraft("");
    if (tag !== "" && !tags.includes(tag)) {
      onChange([...tags, tag]);
    }
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      add();
    }
  }

  return (
    <div className="tag-input">
      <ul className="tag-list" aria-label="Tags sélectionnés">
        {tags.map((tag) => (
          <li key={tag} className="tag-list__tag">
            {tag}
            <button
              type="button"
              className="tag-input__remove"
              aria-label={`Retirer ${tag}`}
              onClick={() =>
                onChange(tags.filter((candidate) => candidate !== tag))
              }
            >
              ×
            </button>
          </li>
        ))}
      </ul>
      <input
        aria-label="Nouveau tag"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={onKeyDown}
      />
      <button type="button" onClick={add}>
        Ajouter
      </button>
    </div>
  );
}
