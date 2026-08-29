# Changelog

All notable changes to `cg-aos` are documented here.

## [Unreleased]

## [0.1.2] - 2026-08-29

### Fixed

- Observer `once` and repeat state is now stored per `cgAOS.init()` instance instead of mutating shared DOM elements, so multiple instances no longer inherit each other's configuration.
- The TypeScript declarations now expose the package's existing default export as well as the named `cgAOS` export.

### Added

- Dependency-free Node regression coverage for independent observer instances.
- TypeScript API coverage for default and named imports.
- Node 18 and Node 22 CI gates for tests, type checking, builds, production dependency audits and package-content verification.
- CI-gated GitHub releases, with optional npm publication when repository credentials are configured.

[0.1.2]: https://github.com/Codegenie-BE/cg-aos/compare/v0.1.1...v0.1.2
