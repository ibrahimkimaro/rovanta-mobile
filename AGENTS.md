# ROVANTA Mobile — Engineering & Architecture Guide

This is an Expo / React Native mobile application for **ROVANTA** (Tanzania's Vehicle Rental & Professional Driver Marketplace). Prioritize mobile-first patterns, strict type safety, defensive network handling, smooth animations, and cross-platform compatibility (iOS, Android, Web).

## 1. Code Quality, Type Safety & Architecture
- **Strict TypeScript:** `strict: true` must stay enabled. Never use `any`, `@ts-ignore`, or unsafe `as` type assertions. Define explicit interfaces for navigation routes, API contracts, and component props.
- **Clean Separation:** Keep JSX components purely presentational. Move business logic, side effects, and state orchestration into custom hooks (`use<FeatureName>`).
- **Server & Client State:** Use **TanStack Query** (`useQuery` / `useMutation`) for all remote API state, caching, and retries. Use **Zustand** strictly for lightweight global client/UI state—never duplicate server data in global stores.
- **Component & List Performance:** Keep components under 250 lines. Use `@shopify/flash-list` (or `FlatList` with `keyExtractor` using stable database IDs, never array indices) for scrollable data. Avoid inline object/function creation inside list item renders.

## 2. Defensive Functionality & Mobile Resilience
- **Network & Lifecycle Safety:** Pass `AbortSignal` to every network request so TanStack Query automatically cancels in-flight calls on screen unmount or rapid query changes. Disable action buttons while `mutation.isPending` is true to prevent duplicate submissions.
- **Runtime Payload Validation:** Never trust external API responses, deep links, or local storage data blindly. Validate all external boundaries with **Zod** schemas before data enters app state.
- **Offline & Poor Connectivity:** Handle offline states gracefully using `@react-native-community/netinfo` + TanStack Query offline awareness. Show clear, non-blocking offline banners and queue idempotent mutations safely.
- **Resilient Error Handling:** Wrap navigation stacks and major feature screens in React Error Boundaries with safe recovery actions. Never leave empty `catch {}` blocks; map network/API errors into typed, user-friendly messages.

## 3. Security & Secrets
- Store authentication tokens, biometric unlock state, and onboarding flags in `expo-secure-store` (native Keychain/Keystore), never plain `AsyncStorage` or `localStorage` for secrets.
- Always validate restored storage payloads with Zod before hydrating Zustand state.
- Support biometric unlock (`expo-local-authentication`) only as an opt-in convenience layered over a valid, securely stored session.

## 4. Expo SDK & Commands
Expo ships breaking changes every SDK release. Before writing code against an Expo API, verify against the installed SDK version in `package.json`.

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # strict typecheck
npx expo-doctor             # diagnose dependency and config issues
```

Run `npx tsc --noEmit` before declaring any task done.

## 5. Navigation & Project Structure
- Use **Expo Router** for all navigation. Routes live in `src/app/` — keep non-route code outside `src/app/`:
  - `src/config/` — environment & brand theme tokens
  - `src/lib/` — typed Axios client, error mapper, secure storage, QueryClient
  - `src/store/` — lightweight Zustand client/UI stores
  - `src/components/ui/` — reusable presentational primitives & `ErrorBoundary`
  - `src/features/<feature>/` — `schemas/`, `api/`, `hooks/`, `components/`
- If `ios/` and `android/` directories do not exist, they are generated (CNG). Configure native behavior in `app.json` and config plugins.
