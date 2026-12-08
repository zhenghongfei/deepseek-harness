# Building and running dsh on HarmonyOS (OpenHarmony PC)

This fork builds and runs dsh from source on OpenHarmony PC (aarch64).
All porting changes live in configuration layers — dependency overrides, a
types-only patch, a JS polyfill, and one platform exemption — and leave dsh
application code untouched. See commit `bc15d2531b`.

## Requirements

| Item | Requirement |
|---|---|
| System | OpenHarmony PC (verified on HAD-W24, HongMeng Kernel 1.13.0, aarch64) |
| Node | ≥ 26 (verified on 26.13.0; the engines field asks for ≥26.13.1, which only warns) |
| pnpm | v11+ (workspaces, overrides, patchedDependencies) |
| git | an SSH key for github.com when pushing |

All build, git hook, and dsh commands below require the `TMPDIR` prefix
shown in each command.

## Build

```sh
cd deepseek-harness

# 1. Install dependencies (@ohos-ports builds replace the affected packages,
#    and the koffi types patch applies automatically)
TMPDIR=/data/storage/el2/base/haps/entry/files/tmp pnpm install

# 2. Full build (build:artifacts + build:check in parallel; 9/9 gates pass)
TMPDIR=/data/storage/el2/base/haps/entry/files/tmp pnpm run build
```

All artifacts stay inside the repository: `packages/*/*/lib`,
`apps/cli/lib`, `apps/web/dist`, and so on.

## Run

```sh
# Start the web UI (opens the default browser; pass --no-open to disable)
TMPDIR=/data/storage/el2/base/haps/entry/files/tmp pnpm dsh web

# Real conversations need an API key
DEEPSEEK_API_KEY=sk-xxx TMPDIR=/data/storage/el2/base/haps/entry/files/tmp pnpm dsh web
```

## Why the overrides exist

The HongMeng kernel signature-checks every ELF passed to dlopen
(`/proc/sys/kernel/verify_sig_control` mode:1; cannot be disabled without
root) and requires a well-formed 28-byte `.note.ohos.ident`. The upstream
npm openharmony napi bindings (rolldown, oxc-resolver, rollup, oxlint) ship
a malformed note that cannot be repaired in place, so `pnpm-workspace.yaml`
redirects them to `@ohos-ports` builds that carry the proper note.
`vite@5.4.21>esbuild` pins 0.25.12 because 0.21.5 predates openharmony
support.

The remaining three adaptations:

- `patches/@ohos-ports__koffi*.patch` — types-only patch (koffi 3.x-style
  default export plus a declaration-merged `type.size`), applied by pnpm at
  install time; no runtime changes
- `shims/node-addon-require-builtin` — pure-JS polyfill replacing the
  native addon that has no openharmony prebuild (paired with the
  `--expose-internals` flag in the dsh bin script)
- `packages/credentials/credentials-local` — skips the owner-only mode
  probe on openharmony, where `/storage` mirrors group bits onto the owner
  (chmod 600 still reports 660)

## Known limitations

- Real conversations require `DEEPSEEK_API_KEY`
- The node engines warning (26.13.0 vs ≥26.13.1) is harmless
- The desktop bundle path is not verified on HarmonyOS; only the Web form is
