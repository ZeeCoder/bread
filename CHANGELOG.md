# CHANGELOG

## 1.2.0

- Migrated from Create React App to Vite, React 19 and TypeScript 7.
- Restyled with Tailwind CSS and shadcn/ui, keeping the original layout.
- Switched from Yarn to pnpm, and from Prettier/Husky to oxfmt, oxlint and simple-git-hooks.
- Removed offline (PWA) support and the service worker.
- The language choice is now stored in localStorage.
- Added Playwright end-to-end tests.

## 1.1.11

- Refactored in TypeScript and Emotion.
- Removed the AddToHome button as browsers have removed support for it: https://github.com/w3c/manifest/pull/836

## 1.1.10

- Fixed the starter input so that it can have both even and odd values.
- Inputs can no longer have negative values.
- Division will no longer produce floating numbers behind the scenes.
- Inputs no longer keep a leading 0 when the input value is deleted, and then
  replaced with something else.

## 1.1.9

- Added multipliers

## 1.1.8

- Test bump to see changes

## 1.1.7

- Test bump to see changes

## 1.1.6

- Test bump to see changes

## 1.1.5

- Test bump to see changes

## 1.1.4

- Test bump to see changes

## 1.1.3

- Added a version notifier to the UI

## 1.1.2

- Internal refactor to prepare the calculator for loading recipes
- UI changes due to the refactor

## 1.1.1

- hotfix for inputs after the hooks refactor
- Hydration bar now won't go over 100%
- Better version number styling
- Fix for the remove button to use hash keys, so that removal works in a
  consistent manner
- Numbers are better handled with empty inputs
- Translated the add to home buttons

## 1.1.0

- Refactor in hooks
- Hydration bar

## 1.0.0

- Initial release
