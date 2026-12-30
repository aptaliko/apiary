import { sql } from 'drizzle-orm';
import { check, date, index, integer, pgTable, text, timestamp, uuid, boolean } from 'drizzle-orm/pg-core';

// All timestamps are timestamptz, stored in UTC. Athens calendar dates are `date`
// columns holding the Athens day (spec 5: dates are the Athens calendar).
const tstz = (name: string) => timestamp(name, { withTimezone: true });

// Better Auth's user, session, account and verification tables. Their column names
// follow reforme's, so the Better Auth adapter needs no mapping beyond these tables.
export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').notNull().unique(),
  name: text('name').notNull(),
  image: text('image'),
  emailVerified: boolean('email_verified').notNull().default(false),
  createdAt: tstz('created_at').notNull().defaultNow(),
  updatedAt: tstz('updated_at').notNull().defaultNow(),
});

export const sessions = pgTable(
  'session',
  {
    id: text('id').primaryKey(),
    token: text('token').notNull().unique(),
    expiresAt: tstz('expires_at').notNull(),
    ipAddress: text('ip_address'),
    userAgent: text('user_agent'),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    createdAt: tstz('created_at').notNull().defaultNow(),
    updatedAt: tstz('updated_at').notNull().defaultNow(),
  },
  (t) => [index('session_user_id_idx').on(t.userId)],
);

export const accounts = pgTable(
  'account',
  {
    id: text('id').primaryKey(),
    accountId: text('account_id').notNull(),
    providerId: text('provider_id').notNull(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    accessToken: text('access_token'),
    refreshToken: text('refresh_token'),
    idToken: text('id_token'),
    accessTokenExpiresAt: tstz('access_token_expires_at'),
    refreshTokenExpiresAt: tstz('refresh_token_expires_at'),
    scope: text('scope'),
    password: text('password'),
    createdAt: tstz('created_at').notNull().defaultNow(),
    updatedAt: tstz('updated_at').notNull().defaultNow(),
  },
  (t) => [index('account_user_id_idx').on(t.userId)],
);

export const verifications = pgTable(
  'verification',
  {
    id: text('id').primaryKey(),
    identifier: text('identifier').notNull(),
    value: text('value').notNull(),
    expiresAt: tstz('expires_at').notNull(),
    createdAt: tstz('created_at').notNull().defaultNow(),
    updatedAt: tstz('updated_at').notNull().defaultNow(),
  },
  (t) => [index('verification_identifier_idx').on(t.identifier)],
);

// The beekeeper's hives. The name is text, so it can be a number such as "7".
export const hives = pgTable(
  'hives',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    name: text('name').notNull(),
    createdAt: tstz('created_at').notNull().defaultNow(),
    updatedAt: tstz('updated_at').notNull().defaultNow(),
  },
  (t) => [check('hives_name_length', sql`char_length(${t.name}) BETWEEN 1 AND 40`)],
);

// An inspection (έλεγχος) of one hive: five whole numbers, each 0 to 20 (spec 7.2).
export const inspections = pgTable(
  'inspections',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    hiveId: uuid('hive_id')
      .notNull()
      .references(() => hives.id, { onDelete: 'cascade' }),
    inspectedOn: date('inspected_on', { mode: 'string' }).notNull(),
    populationFrames: integer('population_frames').notNull(),
    broodFrames: integer('brood_frames').notNull(),
    foodSupply: integer('food_supply').notNull(),
    emptyFrames: integer('empty_frames').notNull(),
    queenAge: integer('queen_age').notNull(),
    note: text('note').notNull().default(''),
    createdAt: tstz('created_at').notNull().defaultNow(),
    updatedAt: tstz('updated_at').notNull().defaultNow(),
  },
  (t) => [
    check('inspections_note_length', sql`char_length(${t.note}) <= 500`),
    check('inspections_population_range', sql`${t.populationFrames} BETWEEN 0 AND 20`),
    check('inspections_brood_range', sql`${t.broodFrames} BETWEEN 0 AND 20`),
    check('inspections_food_range', sql`${t.foodSupply} BETWEEN 0 AND 20`),
    check('inspections_empty_range', sql`${t.emptyFrames} BETWEEN 0 AND 20`),
    check('inspections_queen_age_range', sql`${t.queenAge} BETWEEN 0 AND 20`),
    index('inspections_hive_date_idx').on(t.hiveId, t.inspectedOn),
  ],
);

// A harvest (τρύγος) of one hive: a date and whole kilograms, 0 to 200 (spec 7.2).
export const harvests = pgTable(
  'harvests',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    hiveId: uuid('hive_id')
      .notNull()
      .references(() => hives.id, { onDelete: 'cascade' }),
    harvestedOn: date('harvested_on', { mode: 'string' }).notNull(),
    kilograms: integer('kilograms').notNull(),
    note: text('note').notNull().default(''),
    createdAt: tstz('created_at').notNull().defaultNow(),
    updatedAt: tstz('updated_at').notNull().defaultNow(),
  },
  (t) => [
    check('harvests_note_length', sql`char_length(${t.note}) <= 500`),
    check('harvests_kilograms_range', sql`${t.kilograms} BETWEEN 0 AND 200`),
    index('harvests_hive_date_idx').on(t.hiveId, t.harvestedOn),
  ],
);

// A varroa treatment (θεραπεία βαρρόα) of one hive: a date, the treatment used, and an optional note.
export const treatments = pgTable(
  'treatments',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    hiveId: uuid('hive_id')
      .notNull()
      .references(() => hives.id, { onDelete: 'cascade' }),
    treatedOn: date('treated_on', { mode: 'string' }).notNull(),
    treatmentType: text('treatment_type').notNull(),
    note: text('note').notNull().default(''),
    createdAt: tstz('created_at').notNull().defaultNow(),
    updatedAt: tstz('updated_at').notNull().defaultNow(),
  },
  (t) => [
    check('treatments_type_length', sql`char_length(${t.treatmentType}) BETWEEN 1 AND 60`),
    check('treatments_note_length', sql`char_length(${t.note}) <= 500`),
    index('treatments_hive_date_idx').on(t.hiveId, t.treatedOn),
  ],
);
