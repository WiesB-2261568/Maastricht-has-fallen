import { pgTable, serial, integer, text, timestamp, boolean, doublePrecision } from 'drizzle-orm/pg-core';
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
  zone: integer('zone').notNull(), // 0-6
  active: boolean('active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  createdBy: text('created_by')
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

export const inzending = pgTable('inzending', {
  id: serial('id').primaryKey(),
  opdrachtId: integer('opdracht_id')
    .notNull()
    .references(() => opdracht.id, { onDelete: 'cascade' }),
  teamId: integer('team_id')
    .notNull()
    .references(() => team.id, { onDelete: 'cascade' }),
  submittedBy: text('submitted_by')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  photoPath: text('photo_path'), // Deprecated: kept for backward compatibility, will use first photo from inzendingPhoto. Nullable for video-only submissions.
  videoPath: text('video_path'),
  latitude: doublePrecision('latitude'),
  longitude: doublePrecision('longitude'),
  note: text('note'),
  status: text('status', { enum: ['pending', 'approved', 'rejected'] })
    .notNull()
    .default('pending'),
  submittedAt: timestamp('submitted_at').defaultNow().notNull()
});

export const inzendingPhoto = pgTable('inzending_photo', {
  id: serial('id').primaryKey(),
  inzendingId: integer('inzending_id')
    .notNull()
    .references(() => inzending.id, { onDelete: 'cascade' }),
  photoPath: text('photo_path').notNull(),
  order: integer('order').notNull().default(0),
  uploadedAt: timestamp('uploaded_at').defaultNow().notNull()
});

export const inzendingRelations = relations(inzending, ({ one, many }) => ({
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
  }),
  photos: many(inzendingPhoto)
}));

export const inzendingPhotoRelations = relations(inzendingPhoto, ({ one }) => ({
  inzending: one(inzending, {
    fields: [inzendingPhoto.inzendingId],
    references: [inzending.id]
  })
}));

export * from './auth.schema';
