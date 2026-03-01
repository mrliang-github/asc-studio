# Contributing to ASC Studio

Thank you for your interest in contributing to ASC Studio! This guide will help you get started.

## Prerequisites

Before you begin, make sure you have the following installed:

- **Node.js 20+** — [Download here](https://nodejs.org/)
- **pnpm** — Install via `corepack enable` or `npm install -g pnpm`
- **App Store Connect API Key** — Required to interact with Apple's APIs. See [Apple's documentation](https://developer.apple.com/documentation/appstoreconnectapi/creating_api_keys_for_app_store_connect_api) for how to generate one.

## Development Setup

1. **Fork and clone the repository:**

   ```bash
   git clone https://github.com/<your-username>/asc-studio.git
   cd asc-studio
   ```

2. **Install dependencies:**

   ```bash
   pnpm install
   ```

3. **Configure your environment:**

   Set up your App Store Connect API key credentials as needed by the application.

4. **Start the development server:**

   ```bash
   pnpm dev
   ```

   The app will be available at `http://localhost:3000`.

## Project Structure

```
asc-studio/
├── app/                  # Next.js App Router pages
│   ├── [locale]/         # Locale-based routing (i18n)
│   │   ├── apps/         # App management pages
│   │   ├── bundle-ids/   # Bundle ID management
│   │   ├── certificates/ # Certificate management
│   │   ├── devices/      # Device management
│   │   ├── profiles/     # Provisioning profile management
│   │   └── settings/     # Settings pages
│   └── api/              # API routes
├── components/           # Reusable React components
│   ├── layout/           # Layout components (sidebar, header, etc.)
│   ├── localization/     # Locale switching components
│   ├── providers/        # React context providers
│   ├── screenshot/       # Screenshot-related components
│   ├── shared/           # Shared/common components
│   └── ui/               # shadcn/ui primitives
├── i18n/                 # next-intl configuration
├── lib/                  # Utility functions and API clients
├── messages/             # Translation files (en.json, zh.json)
└── public/               # Static assets
```

## Submitting a Pull Request

1. **Create a branch** from `main` for your changes:

   ```bash
   git checkout -b feat/your-feature-name
   ```

   Use a descriptive branch name with a prefix:
   - `feat/` — New feature
   - `fix/` — Bug fix
   - `docs/` — Documentation only
   - `refactor/` — Code refactoring
   - `chore/` — Tooling, CI, dependencies

2. **Make your changes** and ensure they follow the guidelines below.

3. **Run checks locally** before pushing:

   ```bash
   pnpm lint          # ESLint
   pnpm tsc --noEmit  # TypeScript type checking
   pnpm build         # Production build
   ```

4. **Commit your changes** with a clear, descriptive message:

   ```bash
   git commit -m "feat: add support for in-app purchase management"
   ```

5. **Push your branch** and open a pull request against `main`:

   ```bash
   git push origin feat/your-feature-name
   ```

6. **Fill out the PR description** explaining what changes you made and why.

7. Wait for CI checks to pass and a maintainer to review your PR.

## Code Style Guidelines

- This project uses **ESLint** with `eslint-config-next` (core-web-vitals + TypeScript rules). Run `pnpm lint` to check your code.
- Use **TypeScript** for all new code. Avoid `any` types whenever possible.
- Use **Tailwind CSS** for styling. Do not introduce additional CSS frameworks.
- Follow existing patterns in the codebase for component structure and naming.

## Internationalization (i18n) Guidelines

All user-visible text **must** be internationalized using [next-intl](https://next-intl.dev/). Do not hardcode strings in components.

**Correct:**

```tsx
import { useTranslations } from "next-intl";

export function MyComponent() {
  const t = useTranslations("MyComponent");
  return <h1>{t("title")}</h1>;
}
```

**Incorrect:**

```tsx
export function MyComponent() {
  return <h1>My Title</h1>; // ❌ Hardcoded string
}
```

When adding new user-facing text:

1. Add translation keys to **both** `messages/en.json` and `messages/zh.json`.
2. Use the `useTranslations` hook (client components) or `getTranslations` function (server components) from `next-intl`.
3. Group related keys under a descriptive namespace that matches the component or page name.

## Reporting Issues

If you find a bug or have a feature request, please [open an issue](https://github.com/your-org/asc-studio/issues) with a clear description and steps to reproduce (if applicable).

## License

By contributing to ASC Studio, you agree that your contributions will be licensed under the [MIT License](./LICENSE).
