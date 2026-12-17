# game-selection Specification

## Purpose

Lets the player choose which maths game to play from a welcome screen, and return to that screen from within a game.

## Requirements

### Requirement: Welcome screen offers the games
The app SHALL open on a welcome screen that offers Sam's Market as playable and shows Game 2 and Game 3 as coming soon.

#### Scenario: First visit
- **WHEN** the player opens the app
- **THEN** the welcome screen is shown with Sam's Market, Game 2 and Game 3

#### Scenario: Unavailable game
- **WHEN** the player taps a coming-soon game
- **THEN** nothing starts and the welcome screen remains

#### Scenario: Choosing the shop
- **WHEN** the player chooses Sam's Market
- **THEN** the difficulty choice is shown

### Requirement: Return to the welcome screen
The app SHALL let the player return to the welcome screen from the difficulty choice, the shop, the paying view and the finished view.

#### Scenario: Leaving mid-game
- **WHEN** the player chooses Games while shopping
- **THEN** the welcome screen is shown and the current challenge is discarded

### Requirement: Layout fits the screen
The app SHALL scale each screen to fit a landscape viewport without scrolling or cropping.

#### Scenario: Tablet in landscape
- **WHEN** the app is viewed at 1024 by 768
- **THEN** every control on the current screen is visible and usable

#### Scenario: Portrait screen
- **WHEN** the viewport is taller than it is wide
- **THEN** the player is asked to turn the device, and their progress is kept when they do

### Requirement: Usable without dragging
Every action in the app SHALL be available by tapping or by keyboard as well as by dragging.

#### Scenario: Keyboard play
- **WHEN** the player uses only the keyboard
- **THEN** they can complete a challenge from the welcome screen to the finished view
