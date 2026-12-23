# KAWAII DAYS

A lightweight official-schedule calendar for KAWAII LAB. groups.

## Data collection
GitHub Actions runs every six hours and can also be started manually. The collector reads the public schedule pages for FRUITS ZIPPER, CANDY TUNE, SWEET STEADY, CUTIE STREET and MORE STAR. Events are deduplicated by date and title, with group names merged.

## Local preview
Serve the repository root with any static HTTP server. The calendar reads `data/events.json`.

## Important
The collector only publishes a run when it finds events. Check official source links for final confirmation.