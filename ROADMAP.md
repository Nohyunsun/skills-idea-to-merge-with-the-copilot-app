# Mona's Bookmark Manager App Roadmap

Mona's Bookmark Manager App will make saved links easier to organize, maintain, and protect. This roadmap captures the near-term improvements and the risks that should be addressed as the app evolves.

| Area | Item | Type | Priority |
| --- | --- | --- | --- |
| Discovery | Search and filter bookmarks | Feature | High |
| Maintenance | Edit existing bookmark details | Feature | High |
| Portability | Import and export bookmark data | Feature | High |
| Reliability | Protect against localStorage clearing | Risk | High |

## Planned features

- Add search and filter controls for finding bookmarks quickly by title, URL, or tags.
- Let users edit bookmark titles, URLs, descriptions, and categories after saving.
- Add import/export support for backing up and restoring bookmarks.
- Improve bookmark organization with clearer sorting and grouping options.
- Add confirmation and undo actions for destructive bookmark operations.

## Known bugs & risks

- Clearing browser localStorage deletes all saved bookmarks with no built-in recovery.
- Browser storage can be unavailable or quota-limited, causing saves to fail without clear feedback.
- Search and filtering behavior has not yet been defined for large or duplicate bookmark sets.
