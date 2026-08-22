# Encore — Support & Legal

Static support/privacy/terms pages for the Encore app, published via GitHub Pages.

Source of truth for this content lives in the main (private) Encore repo, under `website/` — keep both in sync when the copy changes there (in particular `frontend/app/settings/legal/privacy.tsx` and `terms.tsx`, which the in-app screens render from).

- `index.html` — support/contact
- `privacy.html` — Privacy Policy
- `terms.html` — Terms of Service
- `join.html` — invite landing; the target of the links the app shares (`join.html?c=CODE`). Its `API` constant is empty until the production backend exists — with no API the page still works as an invite, it just can't name the league.
