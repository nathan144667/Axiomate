import { pgTable, serial, text, boolean, timestamp, integer } from 'drizzle-orm/pg-core';

export const projects = pgTable('projects', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  category: text('category').notNull(),
  imageUrl: text('image_url'),
  technologies: text('technologies').array().notNull(),
  published: boolean('published').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const clientProjects = pgTable('client_projects', {
  id: serial('id').primaryKey(),
  clerkUserId: text('clerk_user_id').notNull(),
  title: text('title').notNull(),
  status: text('status').default('en_attente').notNull(),
  description: text('description').notNull(),
  deliverables: text('deliverables').array().notNull(),
  links: text('links').array().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const invoices = pgTable('invoices', {
  id: serial('id').primaryKey(),
  clerkUserId: text('clerk_user_id').notNull(),
  title: text('title').notNull(),
  filePath: text('file_path').notNull(),
  amount: integer('amount'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const documents = pgTable('documents', {
  id: serial('id').primaryKey(),
  clerkUserId: text('clerk_user_id').notNull(),
  projectId: integer('project_id'),
  title: text('title').notNull(),
  filePath: text('file_path').notNull(),
  fileType: text('file_type').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
