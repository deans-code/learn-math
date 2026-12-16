# Designs

Clickable prototypes. Open `index.html` in a browser; no server or build is needed
(fonts load from Google Fonts when online).

## shop-game

Sam's Market. The player picks a difficulty, gets a shopping list, fills the basket,
guesses the cost and pays. Prices and lists are random for each challenge:

| Level | Prices | List |
| --- | --- | --- |
| Easy | 1p to 10p | 2 or 3 things, up to 2 of each |
| Medium | 2p to 20p | 3 things, up to 3 of each |
| Hard | 10p to £1, in 5p steps | 3 or 4 things, up to 3 of each |

Screens opened directly with `?start=` use one fixed sample challenge.

Source of the [Claude Design canvas](https://claude.ai/artifact/UVQWEyMLeMRJds3KEzMeHi).

| File | What it is |
| --- | --- |
| `Main.dc.html` | The whole game: screens, rules and prices |
| `Level/List/Shop/Guess/Help/Pay/Done.dc.html` | Canvas boards that open `Main` at one screen |
| `canvas.json` | Board layout on the canvas |
| `art/` | Item and shop assistant drawings |
| `support.js` | Local stand-in for the canvas runtime (not uploaded to the canvas) |

Tweaks can be set in the address, for example
`Main.dc.html?start=pay&showCoinTotal=true` or `?priceInPopup=price%20each`.

The canvas and this folder do not sync automatically. Images in the `.dc.html` files
use canvas upload ids, which `support.js` maps to `art/`, so add new art to both.
