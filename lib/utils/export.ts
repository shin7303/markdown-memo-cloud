export function sanitizeFilename(title: string, id: string) {
  const clean = title.replace(/[\\/:*?"<>|\u0000-\u001f]/g, "_").trim() || "無題のメモ";
  return `${clean.slice(0, Math.max(1, 100 - id.slice(0, 8).length - 4 - 1))}-${id.slice(0, 8)}.md`;
}
function yaml(value: string) {
  return JSON.stringify(value);
}
export function markdownExport(note: {
  id: string;
  title: string;
  contentMd: string;
  createdAt: Date;
  updatedAt: Date;
  isArchived: boolean;
  tags: { name: string }[];
}) {
  return `---\ntitle: ${yaml(note.title)}\ncreatedAt: ${yaml(note.createdAt.toISOString())}\nupdatedAt: ${yaml(note.updatedAt.toISOString())}\ntags:\n${note.tags.map((tag) => `  - ${yaml(tag.name)}`).join("\n") || "  []"}\narchived: ${note.isArchived}\n---\n\n${note.contentMd}`;
}
