import 'dotenv/config';
import { db } from './client';
import { sql } from 'kysely';

async function main() {
  // Clear existing data
  await sql`TRUNCATE TABLE answers, responses, fields, form_versions, forms RESTART IDENTITY CASCADE`.execute(db);

  // Customer Feedback v1
  const form = await db
    .insertInto('forms')
    .values({ name: 'Customer Feedback', description: 'Tell us what you think' })
    .returning(['id', 'current_version as currentVersion'])
    .executeTakeFirstOrThrow();

  const v1 = await db
    .insertInto('form_versions')
    .values({ form_id: form.id, version: 1, is_active: true })
    .returning(['id', 'version'])
    .executeTakeFirstOrThrow();

  const fieldsV1 = await db
    .insertInto('fields')
    .values([
      {
        form_version_id: v1.id,
        field_key: 'name',
        type: 'text',
        label: 'Your Name',
        required: false,
        order: 0,
        config: {},
      },
      {
        form_version_id: v1.id,
        field_key: 'satisfaction',
        type: 'radio',
        label: 'Satisfaction',
        required: true,
        order: 1,
        config: { options: ['bad', 'ok', 'great'] },
      },
      {
        form_version_id: v1.id,
        field_key: 'rating',
        type: 'number',
        label: 'Rating (1-5)',
        required: true,
        order: 2,
        config: { min: 1, max: 5 },
      },
    ])
    .returning(['id', 'field_key as fieldKey'])
    .execute();

  // v2: modify rating label and add comment
  const v2 = await db
    .insertInto('form_versions')
    .values({ form_id: form.id, version: 2, is_active: true })
    .returning(['id', 'version'])
    .executeTakeFirstOrThrow();

  const fieldMapV1 = new Map(fieldsV1.map((f) => [f.fieldKey, f]));
  await db
    .insertInto('fields')
    .values([
      // clone name
      {
        form_version_id: v2.id,
        field_key: 'name',
        type: 'text',
        label: 'Your Name',
        required: false,
        order: 0,
        config: {},
      },
      // clone satisfaction
      {
        form_version_id: v2.id,
        field_key: 'satisfaction',
        type: 'radio',
        label: 'Satisfaction',
        required: true,
        order: 1,
        config: { options: ['bad', 'ok', 'great'] },
      },
      // modified rating label
      {
        form_version_id: v2.id,
        field_key: 'rating',
        type: 'number',
        label: 'Rating (1-5 stars)',
        required: true,
        order: 2,
        config: { min: 1, max: 5 },
      },
      // new comment field
      {
        form_version_id: v2.id,
        field_key: 'comment',
        type: 'textarea',
        label: 'Additional Comments',
        required: false,
        order: 3,
        config: { maxLength: 500 },
      },
    ])
    .execute();

  await db
    .updateTable('forms')
    .set({ current_version: 2 })
    .where('id', '=', form.id)
    .execute();

  // Seed some responses for both versions
  const fieldsV2 = await db
    .selectFrom('fields')
    .selectAll()
    .where('form_version_id', '=', v2.id)
    .execute();

  const findField = (arr: any[], key: string) => arr.find((f) => f.field_key === key)!;
  const submit = async (formId: string, versionId: string, values: Record<string, any>) => {
    const response = await db
      .insertInto('responses')
      .values({ form_id: formId, form_version_id: versionId })
      .returning(['id'])
      .executeTakeFirstOrThrow();
    const fields = await db
      .selectFrom('fields')
      .select(['id', 'field_key'])
      .where('form_version_id', '=', versionId)
      .execute();
    const fieldIdByKey = Object.fromEntries(fields.map((f) => [f.field_key, f.id]));
    await db
      .insertInto('answers')
      .values(
        Object.entries(values).map(([k, v]) => ({
          response_id: response.id,
          field_id: fieldIdByKey[k],
          value: typeof v === 'string' ? v : JSON.stringify(v),
        })),
      )
      .execute();
  };

  await submit(form.id, v1.id, {
    name: 'Alice',
    satisfaction: 'great',
    rating: 5,
  });
  await submit(form.id, v1.id, {
    name: 'Bob',
    satisfaction: 'ok',
    rating: 3,
  });
  await submit(form.id, v2.id, {
    name: 'Cara',
    satisfaction: 'great',
    rating: 5,
    comment: 'Awesome!',
  });

  // Event Registration form (single version)
  const eventForm = await db
    .insertInto('forms')
    .values({ name: 'Event Registration', description: 'Register for our event' })
    .returning(['id'])
    .executeTakeFirstOrThrow();
  const eventV1 = await db
    .insertInto('form_versions')
    .values({ form_id: eventForm.id, version: 1, is_active: true })
    .returning(['id'])
    .executeTakeFirstOrThrow();
  await db
    .insertInto('fields')
    .values([
      {
        form_version_id: eventV1.id,
        field_key: 'ticket',
        type: 'select',
        label: 'Ticket Type',
        required: true,
        order: 0,
        config: { options: ['standard', 'vip'] },
      },
      {
        form_version_id: eventV1.id,
        field_key: 'date',
        type: 'date',
        label: 'Attendance Date',
        required: true,
        order: 1,
        config: {},
      },
      {
        form_version_id: eventV1.id,
        field_key: 'newsletter',
        type: 'checkbox',
        label: 'Subscribe to newsletter',
        required: false,
        order: 2,
        config: {},
      },
    ])
    .execute();

  // Event registrations
  await submit(eventForm.id, eventV1.id, {
    ticket: 'standard',
    date: new Date().toISOString(),
    newsletter: true,
  });
  await submit(eventForm.id, eventV1.id, {
    ticket: 'vip',
    date: new Date().toISOString(),
    newsletter: false,
  });

  console.log('Seed complete');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.destroy());


