import { z } from "zod";

const uuid = z.uuid();
export const listNotesSchema = z.object({
  view: z.enum(["active", "archived", "trash"]).default("active"),
  q: z.string().trim().max(100).optional(),
  tagId: uuid.optional(),
  sort: z.enum(["updated", "created", "title"]).default("updated"),
  cursor: z.string().max(1600).optional(),
  limit: z.coerce.number().int().min(1).max(30).default(30),
});
export const createNoteSchema = z
  .object({ title: z.string().trim().min(1).max(200).optional() })
  .strict();
export const updateNoteSchema = z
  .object({
    title: z.string().trim().min(1).max(200).optional(),
    contentMd: z.string().max(100000).optional(),
    isPinned: z.boolean().optional(),
    isArchived: z.boolean().optional(),
    tagIds: z.array(uuid).max(10).optional(),
    expectedVersion: z.number().int().positive().optional(),
    clientMutationId: uuid.optional(),
  })
  .strict()
  .superRefine((value, ctx) => {
    if ((value.title !== undefined || value.contentMd !== undefined) && !value.expectedVersion)
      ctx.addIssue({
        code: "custom",
        message: "expectedVersionが必要です。",
        path: ["expectedVersion"],
      });
  });
export const tagSchema = z.object({ name: z.string().trim().min(1).max(30) }).strict();
