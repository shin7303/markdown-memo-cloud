import {
  boolean,
  check,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { users } from "./auth";

export const notes = pgTable(
  "notes",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 200 }).notNull(),
    contentMd: text("content_md").notNull().default(""),
    isPinned: boolean("is_pinned").notNull().default(false),
    isArchived: boolean("is_archived").notNull().default(false),
    version: integer("version").notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (table) => [
    check("notes_title_length", sql`char_length(${table.title}) between 1 and 200`),
    check("notes_content_length", sql`char_length(${table.contentMd}) <= 100000`),
    check("notes_version_positive", sql`${table.version} >= 1`),
    index("notes_active_idx").on(
      table.userId,
      table.deletedAt,
      table.isArchived,
      table.isPinned,
      table.updatedAt,
      table.id,
    ),
    index("notes_created_idx").on(table.userId, table.createdAt, table.id),
    index("notes_title_lower_idx").on(table.userId, sql`lower(${table.title})`),
  ],
);
