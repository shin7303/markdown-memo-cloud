import { check, integer, pgTable, text, timestamp, varchar } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { users } from "./auth";

export const userPreferences = pgTable(
  "user_preferences",
  {
    userId: text("user_id")
      .primaryKey()
      .references(() => users.id, { onDelete: "cascade" }),
    theme: varchar("theme", { length: 10 }).notNull().default("system"),
    desktopView: varchar("desktop_view", { length: 20 }).notNull().default("split"),
    editorFontSize: integer("editor_font_size").notNull().default(16),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check("preferences_theme", sql`${table.theme} in ('system', 'light', 'dark')`),
    check("preferences_view", sql`${table.desktopView} in ('split', 'editor', 'preview')`),
    check("preferences_font_size", sql`${table.editorFontSize} between 12 and 24`),
  ],
);
