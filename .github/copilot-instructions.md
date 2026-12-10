# Copilot instructions

Project context Copilot should apply to every session in this repository.

## Stack

- Framework: Astro (static output).
- Language: TypeScript.
- Styling: plain CSS in the base layout.

## Conventions

- Keep components small and focused.
- Prefer semantic HTML and accessible markup.
- Do not close, or add closing keywords for, the exercise walkthrough issue (issue #1) in any pull request. The exercise's GitHub Actions workflows manage that issue. When you open a pull request for app work, link only the specific app work-item issue you are implementing.

## Persistence and hydration rules

- **Persistence:** Bookmarks are saved in the browser with `localStorage`. Each bookmark stores the original URL entered by the user plus a locally generated short slug used as a display alias. There is no backend and no URL-shortener service.
- **Hydration:** Any browser-only code that reads or writes `localStorage` must run behind a client-side boundary. In Astro, mount that component with the `client:load` directive (or use an inline `<script>`), so the static build never touches `localStorage` during SSR.
