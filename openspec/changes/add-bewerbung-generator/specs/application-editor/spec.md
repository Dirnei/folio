# Spec Delta

## Purpose

Defines the browser form in which the user edits every part of the application and sees the
result as a live preview before exporting.

## ADDED Requirements

### Requirement: Edit every field
The system SHALL provide German-labelled form inputs for every field of the application data
document, grouped as Person, Deckblatt, Anschreiben, Lebenslauf and Anlagen.

#### Scenario: Edit letter text
- **WHEN** the user changes a paragraph of the cover letter
- **THEN** the stored document contains the changed paragraph

### Requirement: Edit lists
The system SHALL let the user add, remove and reorder recipient lines, letter paragraphs, cover
attachment-list items, CV sidebar pairs, CV sections, section entries/rows, bullets and
attachments.

#### Scenario: Reorder entries
- **WHEN** the user moves the second work-experience entry above the first
- **THEN** the preview shows that entry first

#### Scenario: Remove a section
- **WHEN** the user removes a CV section
- **THEN** it disappears from the document and the preview

### Requirement: Upload images
The system SHALL let the user upload a photo and a signature image (JPEG or PNG), show a
thumbnail, and remove them again.

#### Scenario: Replace photo
- **WHEN** the user uploads a new photo
- **THEN** the cover page and CV preview show the new photo

### Requirement: Upload attachments
The system SHALL let the user add certificate files (PDF, JPEG or PNG), see their names and page
counts, reorder and remove them.

#### Scenario: Unsupported file
- **WHEN** the user selects a file of another type
- **THEN** it is rejected with a German message and the attachments are unchanged

### Requirement: Live preview
The system SHALL show a preview of the generated cover page, letter and CV pages that updates
automatically shortly after the user stops typing.

#### Scenario: Preview follows edits
- **WHEN** the user changes the name and pauses for about a second
- **THEN** the preview shows the new name on the cover page, letter and CV

#### Scenario: Preview error
- **WHEN** the document cannot be rendered
- **THEN** the last successful preview stays visible and a German error notice is shown

### Requirement: Responsive layout
The system SHALL show form and preview side by side on wide screens and as switchable tabs on
narrow screens.

#### Scenario: Narrow screen
- **WHEN** the viewport is narrower than a tablet in portrait orientation
- **THEN** the user switches between "Bearbeiten" and "Vorschau" tabs

### Requirement: Navigate by document structure
The system SHALL show an outline of the application (Person, Deckblatt, Anschreiben, Lebenslauf
with its sidebar, profile, sections and entries, Anlagen) and edit one selected item at a time.
CV sections and entries SHALL be reorderable in the outline by dragging and with Alt+↑/↓.

#### Scenario: Select an entry
- **WHEN** the user clicks a CV entry in the outline
- **THEN** only that entry's fields are shown for editing, with the entry marked in the outline

#### Scenario: Undo a deletion
- **WHEN** the user deletes a CV section or entry
- **THEN** a notice offers "Rückgängig", which restores it at its old position

### Requirement: Preview shows the selection
The system SHALL scroll the preview to the page of the selected item and highlight a selected
CV element (sidebar, profile, section or entry) on the page. Clicking a CV element in the preview
SHALL select it for editing.

#### Scenario: Highlight the selected entry
- **WHEN** the user selects a CV entry that is on the third page
- **THEN** the preview shows the third page with that entry highlighted

#### Scenario: Select from the preview
- **WHEN** the user clicks an entry on a preview page
- **THEN** that entry is selected for editing

### Requirement: Type bullet lists
The system SHALL let the user edit CV bullets like a word-processor list: Enter starts a new
bullet, Backspace at the start of a bullet joins it with the previous one, Shift+Enter keeps a
line break inside a bullet, and pasting several lines creates one bullet per line.

#### Scenario: Paste a list
- **WHEN** the user pastes three lines into an empty bullet
- **THEN** the entry has three bullets with list markers removed

### Requirement: Switch design
The preview SHALL offer a switch between the designs "Klassisch" and "Modern". Switching SHALL
re-render the preview and change the exported PDF without changing any content.

#### Scenario: Switch to modern
- **WHEN** the user chooses "Modern" above the preview
- **THEN** the preview and the exported PDF use the modern design and the exported data stores it

### Requirement: Edit skill bars
The user SHALL be able to add a skill section, add, rename, reorder and remove groups and skills,
and set each skill's level by clicking a segment or with the arrow keys.

#### Scenario: Set a level from the keyboard
- **WHEN** a level segment has focus and the user presses the right arrow key
- **THEN** the level rises by one and the next segment has focus
