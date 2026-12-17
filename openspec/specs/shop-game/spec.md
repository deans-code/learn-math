# shop-game Specification

## Purpose

Sam's Market: a shopping game in which the player collects a list of items, works out the total and pays with coins.

## Requirements

### Requirement: Difficulty levels
The game SHALL offer Easy, Medium and Hard, and set every item's price at random within the chosen level's range for each challenge.

#### Scenario: Easy prices
- **WHEN** an Easy challenge starts
- **THEN** every price is a whole number of pence from 1p to 10p

#### Scenario: Medium prices
- **WHEN** a Medium challenge starts
- **THEN** every price is a whole number of pence from 2p to 20p

#### Scenario: Hard prices
- **WHEN** a Hard challenge starts
- **THEN** every price is from 10p to £1 in 5p steps

### Requirement: Shopping list
Each challenge SHALL show a random shopping list before shopping, with at least one item wanted more than once.

#### Scenario: List size
- **WHEN** a challenge starts
- **THEN** the list has 2 or 3 items up to 2 of each on Easy, 3 items up to 3 of each on Medium, and 3 or 4 items up to 3 of each on Hard

#### Scenario: List stays visible
- **WHEN** the player is in the shop
- **THEN** the list is shown with how many of each item have been collected

### Requirement: Filling the basket
The shop SHALL show each item with its price, and let the player add listed items to the basket and remove them.

#### Scenario: Adding by drag
- **WHEN** the player drags a listed item onto the basket
- **THEN** it is in the basket and the list count goes up

#### Scenario: Not wanted
- **WHEN** the player adds an item that is not on the list, or more of one than the list asks for
- **THEN** the basket is unchanged and Sam says why

#### Scenario: Putting back
- **WHEN** the player taps an item in the basket
- **THEN** it is removed and the list count goes down

### Requirement: Going to the till
The till SHALL accept the basket only when it matches the shopping list.

#### Scenario: Incomplete basket
- **WHEN** the player takes an incomplete basket to the till
- **THEN** they stay in the shop and Sam says what is still needed

#### Scenario: Complete basket
- **WHEN** the player takes a complete basket to the till
- **THEN** they are asked "How much will this basket cost?" with each set of items and its cost shown

### Requirement: Guessing the total
The player SHALL be able to guess the total in pounds and pence, any number of times.

#### Scenario: Wrong guess
- **WHEN** the guess is not the total
- **THEN** the player is told whether it was too high or too low

#### Scenario: Help offered
- **WHEN** the third, sixth or any further third guess is wrong
- **THEN** the player is asked "Do you need help?" and may accept or keep guessing

#### Scenario: Correct guess
- **WHEN** the guess equals the total
- **THEN** the player can open the purse and pay

### Requirement: Step-by-step help
Help SHALL build the total by adding one set of items at a time, and the player MUST answer each step.

#### Scenario: Stuck on a step
- **WHEN** the player gets the same step wrong twice
- **THEN** a hint splits the sum into pounds and pence without giving the answer

#### Scenario: Help completed
- **WHEN** the last step is answered correctly
- **THEN** the player can open the purse and pay

### Requirement: Notes while working out
The basket popup SHALL provide a notes area that the player can type in.

#### Scenario: Notes kept within a challenge
- **WHEN** the player guesses, uses help, or returns to the shop and comes back to the till
- **THEN** their notes are unchanged

#### Scenario: New challenge
- **WHEN** a new challenge starts
- **THEN** the notes are empty

### Requirement: Paying from the purse
The player SHALL pay by moving coins from a purse that can always make the exact total, and only the exact amount is accepted.

#### Scenario: Wrong amount
- **WHEN** the player pays with too little or too much
- **THEN** they are told which and can add or take back coins

#### Scenario: Exact amount
- **WHEN** the coins on the counter equal the total
- **THEN** the finished view offers the next challenge, a change of difficulty, or another game

#### Scenario: Counting is left to the player
- **WHEN** coins are on the counter
- **THEN** their total is not shown
