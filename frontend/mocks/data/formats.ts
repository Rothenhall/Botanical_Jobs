import type { Schemas } from "../types";

// Sample résumé formats. Only the names "Classic" and "Engineering one-page" are real; the rest are stand-ins.
const row = (id: string, name: string, pages: 1 | 2, columns: 1 | 2, photo: boolean, description: string): Schemas["Format"] => ({ id, name, pages, columns, photo, description });

export const formats = [
  row("classic", "Classic", 1, 1, false, "Centred name and plain headings. Fits almost any job."),
  row("engineering-one-page", "Engineering one-page", 1, 1, false, "Skills first, then tight bullets for software roles."),
  row("compact", "Compact", 1, 1, false, "Small margins that fit more on one page."),
  row("modern", "Modern", 1, 1, false, "Clean type with one line of colour."),
  row("minimal", "Minimal", 1, 1, false, "Wide margins and very little decoration."),
  row("editorial", "Editorial", 1, 1, false, "A large name and an opening statement."),
  row("finance", "Finance", 1, 1, false, "Employer first, the way banks expect it."),
  row("consulting", "Consulting", 1, 1, false, "Solid headings with results up front."),
  row("graduate", "Graduate", 1, 1, false, "Education and projects before work history."),
  row("projects-first", "Projects first", 1, 1, false, "Three projects at the top of the page."),
  row("skills-based", "Skills-based", 1, 1, false, "Strengths first. Good for changing careers."),
  row("timeline", "Timeline", 1, 1, false, "Dates down one side, joined by a line."),
  row("monospace", "Monospace", 1, 1, false, "Typed like code, for technical teams."),
  row("left-sidebar", "Left sidebar", 1, 2, false, "Contact and skills on the left."),
  row("right-sidebar", "Right sidebar", 1, 2, false, "Work history first, skills beside it."),
  row("even-split", "Even split", 1, 2, false, "Two equal columns under a large name."),
  row("dark-sidebar", "Dark sidebar", 1, 2, false, "A dark column for your name and skills."),
  row("portrait", "Portrait", 1, 1, true, "A small photo beside your name."),
  row("portrait-sidebar", "Portrait sidebar", 1, 2, true, "A round photo above your contact details."),
  row("portrait-banner", "Portrait banner", 1, 2, true, "Photo and name across a coloured banner."),
  row("detailed", "Detailed", 2, 1, false, "Room for longer roles, projects and talks."),
  row("executive", "Executive", 2, 1, false, "Leadership profile and highlights first."),
  row("academic", "Academic", 2, 1, false, "Education, talks and writing first."),
  row("two-page-sidebar", "Two-page sidebar", 2, 2, false, "Full history with skills down the side."),
  row("tabular-photo", "Tabular with photo", 2, 1, true, "Dated rows and a photo, as in Germany."),
];
