import { pgTable, serial, integer, text, timestamp, boolean } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { user } from './auth.schema';

export const task = pgTable('task', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  priority: integer('priority').notNull().default(1)
});

export const team = pgTable('team', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  code: text('code').notNull().unique(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  createdBy: text('created_by')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' })
});

export const teamMember = pgTable('team_member', {
  id: serial('id').primaryKey(),
  teamId: integer('team_id')
    .notNull()
    .references(() => team.id, { onDelete: 'cascade' }),
  userId: text('user_id')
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

export const opdracht = pgTable('opdracht', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  points: integer('points').notNull().default(10),
  zone: integer('zone').notNull(), // 1-4
  active: boolean('active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  createdBy: text('created_by')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' })
});

export const opdrachtRelations = relations(opdracht, ({ one }) => ({
  creator: one(user, {
    fields: [opdracht.createdBy],
    references: [user.id]
  })
}));

export * from './auth.schema';
