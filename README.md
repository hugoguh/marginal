# <img src="assets/icon-readme.png" width="32" height="32" alt=""> Marginal

A satirical browser game. You are on foot, the bakery is about to close, and the sidewalk belongs to parked cars, council signs and whoever designed it.

![A woman with a dog, stuck between the council's welcome sign and a red car with a crown, all on the sidewalk](docs/images/opening.png)

![A child steps into the road to get around a car parked on the sidewalk](docs/images/around.gif)

**[Play it](https://playmarginal.com/)** in English or Portuguese, with a keyboard or on a phone.

[Ler em português](README.pt.md)

## Why

The satire comes from everyday frustration: the author lives in the Azores, where this is a familiar problem.

The game lets you be eleven people on the same street. Each has a real body width, so a gap that is a squeeze for one is a wall for another. A wheelchair is 66 cm wide here, a twin stroller 72 cm.

## What you can do

| | |
|---|---|
| **Crown** | Crown the car. No damage. It calms you down and charges your power. |
| **Power** | One per character: acid pee, a 412-page letter, "Do you know who I am?" |
| **Phone** | Police or council. They may answer, come, and park on the sidewalk. |
| **Favor** | Once per walk, a very strong cousin or Captain Crosswalk. |
| **Go inside** | Where a house takes the whole sidewalk, walk in one door and out the other. Santa prefers the chimney. |
| **Cliff view** | The street as it feels when the sidewalk ends. |

| | |
|---|---|
| ![The council's welcome sign takes most of the sidewalk](docs/images/sign.png) | ![A zebra crossing that ends in a painted parking space, with a car in it](docs/images/crossing.png) |
| The council's welcome sign leaves 88 cm. | You may cross here. You may not arrive. |

![A girl with braces eats a parked car](docs/images/bite.png)

![Cliff view: a woman in a wheelchair faces a council sign that says Warning, sign ahead](docs/images/ahead.png)

## Put it on your phone

- **iPhone or iPad:** open the game in Safari, tap **Share**, then **Add to Home Screen**.
- **Android:** open it in Chrome, tap the **⋮** menu, then **Add to Home screen**. Chrome may call it **Install app**. Either way it is a shortcut to this web page: nothing comes from an app store.

After the first visit the game usually opens without a connection too.

## How it is built

Plain JavaScript modules and three.js. No build step, no tracking, nothing to install to play.

The rules of the game know nothing about pictures, sound or words, so the tests can play it: they check that all the characters can finish 60 random streets for each errand, and every obstacle on its own. Each character is one file, with its size, its words in both languages, its drawing and its power.

- [How the code is organised](docs/ARCHITECTURE.md), with a table of where to change what
- [Add a character](docs/ADD_A_CHARACTER.md)

Accessibility: full keyboard control, status messages for screen readers, a "less motion" setting that follows your system, "steady hands", which removes the balancing, and "no hurry", which stops the clock.

### Run it

`npm start`, then open <http://127.0.0.1:8000>. (Opening `index.html` with a double click does not work: browsers only load modules from a server.) `npm test` runs the tests and needs Node 22 or newer. `npm run test:browser` plays the game in a real browser, with two fingers, a keyboard and eight screen sizes; it needs `npm install` and `npx playwright install chromium` first, and takes a few minutes.

In the browser console, `Game.begin('santa', 7)` starts street 7 as Santa.

## Thanks

To Carlos Drummond de Andrade, whose 1928 poem *No meio do caminho* had only a stone in the way. There is one stone in every street of the game, in his honor.

Most of the ideas were workshopped with the author's kids.

## Next

A proper school run, with its own street: a drop-off zone, parents on the sidewalk and children climbing out of cars. A first sketch is in the code, switched off in `src/content/release.js`.

After that, other places. Porto first, perhaps.

## Your city

Does your city have the same problem? Take the game there. The colors, the houses, the slogans, the coat of arms and the hills are in one folder, and [this guide](docs/CHANGE_THE_CITY.md) shows how to make your own.

## Fiction

The town and everyone in it are invented, and the billboards are parody, with no link to Visit Azores or any other tourism body. A few jokes lean on real Portuguese traffic rules, but none of it is advice.

## License

Code: MIT. Fonts and three.js: see [CREDITS.md](CREDITS.md).
