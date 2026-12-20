export class Tags {
  private constructor(readonly values: readonly string[]) {}

  static from(labels: readonly string[]): Tags {
    const cleanedLabels = labels
      .map((label) => label.trim())
      .filter((label) => label !== "");
    return new Tags([...new Set(cleanedLabels)]);
  }

  isEmpty(): boolean {
    return this.values.length === 0;
  }

  hasAnyOf(otherTags: Tags): boolean {
    return this.values.some((value) => otherTags.values.includes(value));
  }
}
