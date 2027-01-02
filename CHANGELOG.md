# Changelog

## [3.4.2] - 2027-01-02

### Fixed

- Update dependency versions
- Override vulnerable dependency versions

## [v3.4.1] - 2026-12-28

### Changed

- Allow whitespace in poem and note

### Fixed

- Refactor toolbar to children snippet
- Bump vulnerable dependencies
- Change $lib alias to #lib

## [v3.4] - 2026-09-13

### Added

- Offline mode (PWA)
- Relative time display for poems in the list

### Fixed

- Remove redundant Capacitor share plugin
- Fix Sass deprecation warnings
- Add localization for serif and sans serif font options
- Fix Poke!Help mode staying active after setting language to other than English

## [v3.3] - 2026-07-10

### Added

- Desktop version
- Modal dialog with changelog

### Fixed

- Broken panel swapping
- Remove redundant Save button for stashed poem
- Drop letter-count dependency, use custom function instead
- Lazy load syllable package
- Migrate to loaders method for sveltekit-i18n
- Language selection not persisted
- Hide PokeHelp toggle when language other than English is selected
- Show date format according to locale
- Incorrect contents when sharing
- Auto hide scroll in toolbar
- Disable parsing tag value with strnum package when constructing XMLParser

## [v3.2] - 2026-03-07

### Added

- Auto theme mode option in settings
- Auto saving for stashed poems
- Import and export for stashed poems

### Changed

- Migrated to Svelte 5
- Removed temporary poem files
- Improved manifest file handling

### Fixed

- Disable save and share buttons if poem is empty
- Removed confusing "New" button from toolbar
- Rename poem file only if the name is different
- Some refactoring and cleanup

## [v3.1.1] - 2026-02-01

### Changed

- Remove Capacitor dependencies
- Remove Google Drive and Dropbox storage drivers, use local driver
- Use Lato as default UI font

### Fixed

- Added vite-plugin-top-level-await to silence Chrome/Chromium DevTools errors
- Slightly lighter text color for neo-day theme

## [v3.1.0] - 2024-08-17

### Added

- Poem buffer (#21)
- Sticky toolbar
- Neo, a new default theme pair
- Variable font size for poem and note

### Changed

- Remove rhyme highlighting functionality from PokeHelp
- Refactor share actions for toolbar
- Pads are now editable when opening the previously saved poem
- Migrate icons to Lucide

### Fixed

- Bump outdated dependencies
- Migrate to Bun
- Hotkeys are not captured when focus is on input or textarea (#8)
- Workspace chunk is too big (#9)
- Wrong colors for poem stats and syllables in dark mode (#11)
- Display toast after saving edited poem
- Improve and sync localizations
- Styling fixes

## [v3.0.0] - 2024-03-14

### Added

- Standardized API endpoints for cloud providers
- Toast notifications with Svelte French Toast (#63)
- Mobile sharing with Capacitor Share API (#61)
- Dropbox storage option (#67)
- Keyboard shortcuts (#65)
- New sidebar menu

### Changed

- Major refactoring and cleanup
- Removed TailwindCSS
- Refactored styles to SASS
- Now storing poem and note in XML file (#68)
- Brought back Google Drive integration
- Simplified PokeHelp mode, removed reducing poem groups based on Levenstein distance

### Fixed

- Refactored storage functions into separate TypeScript modules
- Poor internationalization implementation
- Poem and note pads auto sizing
- Style cohesiveness
- Small fixes and improvements

## [v2.1.0] - 2023-10-25

### Added

- New settings dropdown design
- Localization functionality
- New languages: Japanese, Spanish
- Full-width writing pad
- New day theme: Coral Pink by Twilights
- New night theme: Terminal by J33

### Changed

- Removed FontAwesome icons
- UI improvements for small screens, more spacious UI

### Fixed

- Updated vulnerable dependencies
- Improved theme switching
- Security patches

## [2.0.0-rc1] - 2023-08-21

### Added

- Android application

### Changed

- Moved Google Drive integration out
- Refactored app settings to Capacitor Preferences API
- Refactored poem storage to Capacitor Filesystem API
- Proper static site generation with server-side rendering

## [1.2.2] - 2023-06-14

### Fixed

- Errors with Google Drive integration
- Poem stash placeholder text wrong color in dark mode

### Changed

- Removed non-exception prints to console

## [1.2.1] - 2023-06-11

### Fixed

- Unable to load poems from Google Drive

### Changed

- Bump vite from 4.1.4 to 4.1.5

## [1.2.0] - 2023-05-26

### Added

- Log out of Google Drive
- Minimalistic logo that adapts to the theme
- Burger menu on small screens
- New day theme: Cherry Blossom

### Fixed

- Line syllable counters being displayed in wrong places when lines are very long
- Line syllable counters clashing with the poem
- Possibly inadequate notebook auto height behavior
- Oversized text underline
- Incorrect Poem Stash behavior with Google Drive in some cases
- Invalid date and inaccessible when saving previously unsaved poem to Google Drive
- Notebooks being cut off when poem/notes are too long
- Notebooks going goblin mode with very long lines
- Incorrect styling of disabled fields in Safari on iOS for non-default themes

### Changed

- Tweaks for added visual appeal and delight

## [1.1.0] - 2023-04-12

### Added

- Saving contents of edited poems. Delete or save -- you decide
- Red Velvet night theme

### Fixed

- Rhyme coloring issues
- Poem padding so it doesn't get smushed with syllables

### Changed

- Removed Tauri
- Made rhyme highlights blurry

## [1.0.0] - 2023-04-11

### Added

- Confirmation when trying to close the page with unsaved changes to the poem
- PokeHelp mode: highlighting rhymes, syllable counter, text counters (words, characters, lines)
- PokeMarkov
- Cookie Dough theme

### Fixed

- Broken notebook panes when resizing
- Wrong order in Poem Stash

## [0.7.0] - 2023-04-03

### Added

- Black Lobelia theme
- Lemon tart theme
- Google Drive storage option

### Fixed

- Switcher for night themes

## [0.6.1] - 2023-03-28

### Fixed

- Broken layout on Chrome (again... almost)

### Changed

- More elegant way to export a poem
- Constant width when exporting the poem, that corresponds to A4 page at 96 PPI
- Improved wording for saving the poem

## [0.6.0] - 2023-03-27

### Added

- New fonts: Arial, Crimson Roman, Comic Sans MS, Times Old Attic Bold
- Day theme switching
- Night theme switching (default theme -- Chocolate)
- Themes: Strawberry Sundae
- Export poem to image
- Ability to forget the latest draft
- Remember position of poem and note panels

### Fixed

- Poem alignment not being stored in local storage
- Color for label in settings for dark mode
- Greyed out text in mobile browsers when editing is disabled
- Prevent saving poem with empty name

### Changed

- Dark mode doesn't rely on Tailwind's `dark:` selector anymore to enable different night themes

## [0.5.0] - 2023-03-19

### Added

- Dark mode
- Ability to change fonts
- Ability to set poem alignment

### Fixed

- Broken panes on poem editing

## [0.4.0] - 2023-03-14

### Added

- Confirmation when deleting the poem
- Ability to swap notebooks
- Resizing notebooks past their max height (works in a dorky way but it is what it is)

### Changed

- By default, the poem notebook is on the left hand side

### Fixed

- Hidden annoying scroll for poem name
- Dark background for rows in poem stash

## [0.3.0] - 2023-03-08

### Added

- Additional headers for improved security
- Support for building desktop apps with Tauri

### Changed

- Individual poem page is now always available with the same route instead of dynamic routes with poem ID in URL. This was necessary for enabling static adapter w/ prerenderer

## [0.2.0] - 2023-03-07

### Added

- Ability to set poem names

### Fixed

- Duplicating lines and missing line breaks when editing a poem

### Changed

- More convenient layout on small screens
- Poem page includes both notes and poem on one screen

## [0.1.0]

### Added

- Welcome to Poke!Book~
