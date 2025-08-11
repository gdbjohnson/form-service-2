CREATE INDEX IF NOT EXISTS idx_form_versions_form_version ON form_versions(form_id, version);
CREATE INDEX IF NOT EXISTS idx_fields_version_order ON fields(form_version_id, "order");
CREATE INDEX IF NOT EXISTS idx_responses_form_version_time ON responses(form_id, form_version_id, submitted_at);
CREATE INDEX IF NOT EXISTS idx_answers_field ON answers(field_id);
CREATE INDEX IF NOT EXISTS idx_answers_response ON answers(response_id);

