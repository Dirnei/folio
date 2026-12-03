# Spec Delta

## Purpose

Defines the application data document that holds everything needed to generate a job
application, and how it is saved, exported, imported and validated in the browser.

## ADDED Requirements

### Requirement: Application data document
The system SHALL represent one job application as a single data document with a schema version,
containing: person (name, street, zip/city, phone, email, optional photo, optional signature),
position title, place, date, cover settings with an attachments list, letter content, CV content
(sidebar label/value pairs, profile text, ordered sections) and ordered attachment files.

#### Scenario: Sample document is complete
- **WHEN** the app is opened for the first time
- **THEN** it loads a fictional sample document in which every field above is filled
- **AND** no real person's data is contained in it

### Requirement: CV sections
The system SHALL support three kinds of CV sections, each with a title and an icon from a fixed
set: timeline sections (entries with date, place, organization, optional role, optional bullet
list), key/value sections (rows with label and multi-line value) and skill sections (named groups
of skills, each skill with a label and a level from 1 to 5). Section, entry, row, group, skill and
bullet order SHALL be preserved as stored.

#### Scenario: Title-only timeline entry
- **WHEN** a timeline entry has no role and no bullets
- **THEN** the document is valid and the entry renders with date, place and organization only

#### Scenario: Skill levels round-trip
- **WHEN** a skill section with a skill at level 4 is exported and re-imported
- **THEN** the skill keeps its label, its group and level 4

#### Scenario: Order preserved
- **WHEN** a document with sections in order A, B, C is exported and re-imported
- **THEN** the sections are in order A, B, C

### Requirement: Export raw data
The system SHALL export the current document as one JSON file named `Bewerbung_<Name>.json`
that embeds photo, signature and all attachments, so the file alone is sufficient to restore the
application.

#### Scenario: Round trip
- **WHEN** the user exports the data and later imports that file in a fresh browser
- **THEN** every text field, image and attachment is identical to the exported state
- **AND** the generated PDF is identical in content

### Requirement: Import raw data
The system SHALL import a previously exported JSON file, replacing the current document after
validating it against the schema.

#### Scenario: Valid file
- **WHEN** the user imports a valid exported file
- **THEN** the editor and preview show its content

#### Scenario: Invalid or unknown file
- **WHEN** the user imports a file that is not valid JSON, has an unknown schema version, or
  violates the schema
- **THEN** the current document stays unchanged
- **AND** a German error message explains that the file cannot be read and why

### Requirement: Draft persistence
The system SHALL keep the current document in the browser's local storage area so that reloading
or reopening the page restores the last state, including images and attachments.

#### Scenario: Reload keeps work
- **WHEN** the user edits a field and reloads the page
- **THEN** the edited value is still present

### Requirement: New document
The system SHALL let the user start over with an empty document after an explicit confirmation.

#### Scenario: Confirmed reset
- **WHEN** the user chooses "Neu" and confirms
- **THEN** all fields, images and attachments are cleared and the stored draft is replaced

#### Scenario: Cancelled reset
- **WHEN** the user chooses "Neu" and cancels
- **THEN** nothing changes

### Requirement: Design choice
The document SHALL store which design ("Vorlage") it is rendered with: `classic` or `modern`.
A file without the field SHALL import as `classic`.

#### Scenario: Older file without a design
- **WHEN** a file exported before designs existed is imported
- **THEN** it imports without error and renders in the classic design
