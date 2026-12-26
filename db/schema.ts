import { sqliteTable, integer, text, index } from "drizzle-orm/sqlite-core";
export const versions = sqliteTable("versions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  created: integer("created").notNull(),
  body: text("body").notNull(),
  kind: text("kind").notNull(),
  note: text("note").notNull(),
});
export const leads = sqliteTable("leads", {
  id: text("id").primaryKey(),
  created: integer("created").notNull(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  message: text("message").notNull(),
  topic: text("topic").notNull(),
  budget: text("budget").notNull(),
  status: text("status").notNull(),
  brief: text("brief").notNull(),
});
export const media = sqliteTable("media", {
  id: text("id").primaryKey(),
  created: integer("created").notNull(),
  name: text("name").notNull(),
  size: integer("size").notNull(),
  type: text("type").notNull(),
});
export const visits = sqliteTable(
  "visits",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    created: integer("created").notNull(),
    path: text("path").notNull(),
    session: text("session").notNull(),
    action: text("action").notNull(),
    value: integer("value").notNull(),
  },
  (t) => [index("visits_created").on(t.created)],
);
export const throttle = sqliteTable("throttle", {
  key: text("key").primaryKey(),
  expires: integer("expires").notNull(),
  hits: integer("hits").notNull(),
});

export const sessions = sqliteTable(
  "admin_sessions",
  {
    digest: text("digest").primaryKey(),
    expires: integer("expires").notNull(),
  },
  (t) => [index("admin_sessions_expiry").on(t.expires)],
);
