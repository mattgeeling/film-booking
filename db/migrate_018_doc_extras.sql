-- For reference only: lib/doc_schema.php adds these itself the first time
-- they're needed (call sheet / risk assessment extras, Dec 2026).
ALTER TABLE people
  ADD COLUMN phone VARCHAR(50) NULL,
  ADD COLUMN car_reg VARCHAR(20) NULL;

ALTER TABLE call_sheets
  ADD COLUMN general_notes TEXT NULL,
  ADD COLUMN images LONGTEXT NULL;

ALTER TABLE risk_assessments
  ADD COLUMN drone LONGTEXT NULL,
  ADD COLUMN images LONGTEXT NULL;

CREATE TABLE IF NOT EXISTS app_settings (
  setting_key VARCHAR(100) NOT NULL PRIMARY KEY,
  setting_value MEDIUMTEXT NULL,
  updated_by VARCHAR(255) NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;
