# Spec Delta

## Purpose

Defines how the application data becomes one A4 PDF — cover page, cover letter, CV and attached
certificates — in the visual style of the original application.

## ADDED Requirements

### Requirement: Visual style
All generated pages SHALL be A4 and use the Open Sans font family, a dark slate accent (about
`#36404a`), a light grey accent (about `#f0f0f0`) and dark grey body text, matching the original
application in layout and typography (not pixel-identical).

#### Scenario: Compare with original
- **WHEN** the extracted original data is rendered
- **THEN** cover, letter and CV are visually recognisable as the same design as the original PDF

### Requirement: Cover page
When the cover page is enabled, the system SHALL render it first: a full-width slate band with the
name in large white type, a light grey band below with the position title, a round photo
overlapping both bands on the left, and at the bottom a "Kontaktdaten:" column (address, phone,
email) and an "Anlagen:" bullet column. It SHALL have no page number.

#### Scenario: Cover disabled
- **WHEN** the cover page is disabled
- **THEN** the PDF starts with the cover letter

#### Scenario: No photo
- **WHEN** no photo is set
- **THEN** the cover renders without the photo circle and without an empty placeholder

### Requirement: Cover letter
The system SHALL render the cover letter with a slate bar at the top and a grey strip at the left
of every page, the sender block top right, the recipient block left, the date right-aligned, the
bold subject (the position title when no subject is set), salutation, paragraphs, closing, typed
name and signature image. It SHALL flow over as many pages as needed with "Seite N" bottom right.

#### Scenario: Long letter
- **WHEN** the paragraphs do not fit on one page
- **THEN** the text continues on a second page with the same top bar and side strip, labelled
  "Seite 2"

### Requirement: CV layout
The system SHALL render the CV with a grey left sidebar on every page; on the first page a round
photo, the name and "Lebenslauf" in the slate header, sidebar label/value pairs and the profile
text; in the main column each section with icon tile and title, followed by its entries or rows.

#### Scenario: Timeline entry layout
- **WHEN** a timeline entry is rendered
- **THEN** date and place appear bold in the left column, organization bold, role and bullets in
  the right column, with a thin rule below the entry

### Requirement: CV pagination
The CV SHALL flow over as many pages as needed with "Seite N" bottom right (numbering restarting
at 1 for the CV), never separating an entry's header from its first bullets, and SHALL end with
"<place> den <date>" and the signature image.

#### Scenario: Entry at page end
- **WHEN** an entry starts near the bottom of a page
- **THEN** its date, organization and role are never left alone at the bottom with all bullets on
  the next page

### Requirement: Attachments in PDF
The system SHALL append all attachment files after the generated pages in their stored order:
PDF attachments with all pages unchanged, image attachments each as one A4 page scaled to fit.

#### Scenario: Mixed attachments
- **WHEN** the attachments are a 2-page PDF and a JPEG
- **THEN** the exported PDF ends with those 2 pages followed by one page with the image

### Requirement: Export PDF
The system SHALL generate the complete PDF in the browser and download it as
`Bewerbung_<Name>.pdf`, showing its file size after export.

#### Scenario: Export
- **WHEN** the user chooses "PDF exportieren"
- **THEN** a PDF containing cover (if enabled), letter, CV and attachments is downloaded
- **AND** its file size is shown

#### Scenario: Text is selectable
- **WHEN** the exported PDF is opened in a PDF viewer
- **THEN** the text of the generated pages is selectable and searchable

### Requirement: Content-driven template
The rendered pages SHALL contain only content from the data document and the fixed labels of the
design (such as "Kontaktdaten:", "Anlagen:", "Lebenslauf", "Seite"); no applicant data is built
into the template.

#### Scenario: Empty optional fields
- **WHEN** an optional field such as phone or role is empty
- **THEN** its line is omitted rather than rendered empty

### Requirement: Modern design
The system SHALL offer a second design, "Modern", rendering the same data as cover, letter and
CV: a teal accent, a header with a slanted edge, the personal data and profile under the CV
header instead of a sidebar, and entries on a vertical timeline. Page numbering, pagination and
attachment merging SHALL behave as in the classic design.

#### Scenario: Same content in both designs
- **WHEN** the sample is rendered in the modern design
- **THEN** it has a cover, a one-page letter and a one-page CV, each starting at "Seite 1"

### Requirement: Skill bars
Both designs SHALL render a skill section as its groups with one bar of five segments per skill,
filled up to the skill's level. The modern design SHALL place the groups as cards, two per row.

#### Scenario: Level shown as segments
- **WHEN** a skill has level 3
- **THEN** its bar shows three filled and two empty segments

### Requirement: Template folders
Each template SHALL be a folder in `templates/` with a `template.json` (display name and
description) and a `template.typ` providing the text style and the cover, letter and CV. The
editor SHALL offer every such folder without further registration, and every template SHALL
pass the same automated checks (document order, page numbering, pagination, selectable text,
preview markers, no personal data).

#### Scenario: A contributed template appears
- **WHEN** a folder with a valid `template.json` and `template.typ` is added to `templates/`
- **THEN** after building, the editor offers it and the template checks run against it

#### Scenario: A template misses a preview marker
- **WHEN** a template renders a CV entry without its markers
- **THEN** `npm run template:check` fails and names the missing element
