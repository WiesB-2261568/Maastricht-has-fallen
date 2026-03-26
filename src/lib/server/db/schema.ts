import { mysqlTable, serial, int, text, timestamp, boolean, double, varchar, bigint } from 'drizzle-orm/mysql-core';
import { relations } from 'drizzle-orm';
import { user } from './auth.schema';

export const task = mysqlTable('task', {
  id: int('id').autoincrement().primaryKey(),
  title: text('title').notNull(),
  priority: int('priority').notNull().default(1)
});

export const team = mysqlTable('team', {
  id: bigint('id', { mode: 'number', unsigned: true }).autoincrement().primaryKey(),
  name: text('name').notNull(),
  code: varchar('code', { length: 255 }).notNull().unique(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  createdBy: varchar('created_by', { length: 255 })
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' })
});

export const teamMember = mysqlTable('team_member', {
  id: int('id').autoincrement().primaryKey(),
  teamId: bigint('team_id', { mode: 'number', unsigned: true })
    .notNull()
    .references(() => team.id, { onDelete: 'cascade' }),
  userId: varchar('user_id', { length: 255 })
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  role: text('role', { enum: ['leader', 'member'] }).notNull().default('member'),
  joinedAt: timestamp('joined_at').defaultNow().notNull()
});

export const teamRelations = relations(team, ({ one, many }) => ({
  creator: one(user, {
    fields: [team.createdBy],
    references: [user.id]
  }),
  members: many(teamMember)
}));

export const teamMemberRelations = relations(teamMember, ({ one }) => ({
  team: one(team, {
    fields: [teamMember.teamId],
    references: [team.id]
  }),
  user: one(user, {
    fields: [teamMember.userId],
    references: [user.id]
  })
}));

export const opdracht = mysqlTable('opdracht', {
  id: bigint('id', { mode: 'number', unsigned: true }).autoincrement().primaryKey(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  points: int('points').notNull().default(10),
  zone: int('zone').notNull(), // 1-4
  active: boolean('active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  createdBy: varchar('created_by', { length: 255 })
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' })
});

export const opdrachtRelations = relations(opdracht, ({ one, many }) => ({
  creator: one(user, {
    fields: [opdracht.createdBy],
    references: [user.id]
  }),
  inzendingen: many(inzending)
}));

export const inzending = mysqlTable('inzending', {
  id: int('id').autoincrement().primaryKey(),
  opdrachtId: bigint('opdracht_id', { mode: 'number', unsigned: true })
    .notNull()
    .references(() => opdracht.id, { onDelete: 'cascade' }),
  teamId: bigint('team_id', { mode: 'number', unsigned: true })
    .notNull()
    .references(() => team.id, { onDelete: 'cascade' }),
  submittedBy: varchar('submitted_by', { length: 255 }) // Aangepast
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  photoPath: text('photo_path').notNull(),
  latitude: double('latitude'),
  longitude: double('longitude'),
  note: text('note'),
  status: text('status', { enum: ['pending', 'approved', 'rejected'] })
    .notNull()
    .default('pending'),
  submittedAt: timestamp('submitted_at').defaultNow().notNull()
});

export const inzendingRelations = relations(inzending, ({ one }) => ({
  opdracht: one(opdracht, {
    fields: [inzending.opdrachtId],
    references: [opdracht.id]
  }),
  team: one(team, {
    fields: [inzending.teamId],
    references: [team.id]
  }),
  submitter: one(user, {
    fields: [inzending.submittedBy],
    references: [user.id]
  })
}));

export * from './auth.schema'
