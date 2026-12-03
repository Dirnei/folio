# Spec Delta

## Purpose

Guarantees that applicant data stays in the user's browser and that the public site makes no
requests to third parties, and provides the legal pages a site run from Germany needs.

## ADDED Requirements

### Requirement: Local-only processing
The system SHALL process all application data (editing, preview, PDF generation, import and
export) inside the user's browser and SHALL NOT transmit it to any server.

#### Scenario: Export without network
- **WHEN** the page has loaded and the network is then disconnected
- **THEN** editing, preview, import, data export and PDF export still work

### Requirement: No third-party requests
The site SHALL load every resource — fonts, scripts, styles, icons and compiler modules — from
its own origin, and SHALL make no request to any other origin (no font services, CDNs or
analytics). The page SHALL declare a content security policy that restricts loading to its own
origin.

#### Scenario: Full session
- **WHEN** a user opens the site, edits, previews and exports a PDF
- **THEN** every network request goes to the site's own origin

### Requirement: No real data published
The published site and the source repository SHALL contain only fictional sample data.

#### Scenario: Repository check
- **WHEN** the repository content is inspected
- **THEN** it contains no real applicant's name, photo, signature, certificates or exported files

### Requirement: Legal pages
The site SHALL provide an "Impressum" page and a "Datenschutzerklärung" page, linked from every
page. The Datenschutzerklärung SHALL state that data is processed only in the browser, that a
draft is stored in the browser's local storage, and that the site is hosted on GitHub Pages,
which logs visitor IP addresses.

#### Scenario: Footer links
- **WHEN** a user is on any page of the site
- **THEN** links to "Impressum" and "Datenschutz" are visible in the footer

### Requirement: Operator details from the build
The operator's name, address and e-mail on both legal pages SHALL come from the build
environment (`OPERATOR_NAME`, `OPERATOR_STREET`, `OPERATOR_CITY`, `OPERATOR_EMAIL`). The deploy
build SHALL fail if any is missing; other builds show placeholders.

#### Scenario: Operator details missing on deploy
- **WHEN** the deploy build runs without `OPERATOR_EMAIL`
- **THEN** the build fails naming the missing variable, and nothing is published
