# deployment Specification

## Purpose

Checks every change and publishes the app to Cloudflare Pages from GitHub Actions, without exposing deployment credentials.

## Requirements

### Requirement: Changes are checked
Every pull request and every push to `main` SHALL be linted, type-checked, tested and built.

#### Scenario: Failing check
- **WHEN** a check fails
- **THEN** the workflow fails and nothing is deployed

### Requirement: Main is published
A push to `main` that passes all checks SHALL be deployed to the Cloudflare Pages production site.

#### Scenario: Merge to main
- **WHEN** a passing commit reaches `main`
- **THEN** the production site serves that commit's build

#### Scenario: Pull request
- **WHEN** a pull request is opened or updated
- **THEN** checks run and nothing is deployed

### Requirement: Deployment credentials are protected
Credentials MUST come from GitHub secrets, be available only to the deployment step on `main`, and never appear in the repository or logs.

#### Scenario: Pull request from a fork
- **WHEN** a fork opens a pull request
- **THEN** its workflow run has no access to Cloudflare credentials

#### Scenario: Missing credentials
- **WHEN** the secrets are not configured
- **THEN** the deployment fails with a message naming what is missing
