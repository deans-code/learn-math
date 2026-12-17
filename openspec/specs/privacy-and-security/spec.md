# privacy-and-security Specification

## Purpose

Protects the children who play: the app collects nothing, stores nothing on their device and talks to nobody but its own host.

## Requirements

### Requirement: No data kept on the device
The app MUST NOT write cookies, local storage, session storage, IndexedDB or caches through a service worker.

#### Scenario: After playing
- **WHEN** the player completes a challenge, including typing notes
- **THEN** the browser holds no cookies or stored data for the app

#### Scenario: Reload
- **WHEN** the page is reloaded
- **THEN** the welcome screen is shown and nothing from before remains

### Requirement: No third-party requests
The app SHALL load everything from its own origin, and MUST NOT include analytics, advertising or tracking.

#### Scenario: Network activity
- **WHEN** a full challenge is played
- **THEN** every request goes to the app's own origin

### Requirement: Player input stays in the page
The app MUST NOT send anything the player types or does to any server, and SHALL treat typed text only as text.

#### Scenario: Markup in notes
- **WHEN** the player types HTML or script into the notes
- **THEN** it appears as typed and nothing runs

### Requirement: No personal information requested
The app MUST NOT ask for a name, age, email address or any other personal information.

#### Scenario: Playing
- **WHEN** the player uses any screen
- **THEN** no control asks who they are

### Requirement: Restrictive security headers
The published app SHALL send response headers that limit content to its own origin, forbid framing, block content type sniffing, send no referrer, disable unused device features and require HTTPS.

#### Scenario: Header check
- **WHEN** any page of the published app is requested
- **THEN** the response carries those headers

#### Scenario: Policy compatibility
- **WHEN** the app is played with the headers applied
- **THEN** the browser reports no content security policy violations
