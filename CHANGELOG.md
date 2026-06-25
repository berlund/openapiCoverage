# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]
###  Changed
- Output needs to be triggered in Jest's global teardown hook
- Changed report output options

### Added
- Support for running multiple test files and aggregation of results
- Simple statistics in console output
- Output of coverage data in JSON
- aggregate() for aggregating coverage results
- exported type definitions

### Removed
- No more report options when constructing the Coverage object
- printCoverage function

## [0.0.5] - 2024-05-27

### Fixed
- Support use cases where Axios client was configured with a baseURL

### Added
- Optional path prefix parameter for specifications where base path is defined in server, not entirely in method paths
- Support for adding multiple Axios instances

## [0.0.4] - 2024-05-27

### Changed

- First working version


[unreleased]: https://github.com/berlund/openapiCoverage/compare/v0.0.5...HEAD
[0.0.5]: https://github.com/berlund/openapiCoverage/compare/v0.0.4...v0.0.5
[0.0.4]: https://github.com/berlund/openapicoverage/releases/tag/v0.0.4
