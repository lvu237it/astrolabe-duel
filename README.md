# Astrolabe: Four-Suit Duel

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/lvu237it/astrolabe-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/lvu237it/astrolabe-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

An original tactical card game that runs 100% offline in a desktop browser from static files.

## How to Play
- **Goal**: Reduce Vespera, the Clockwork Archivist, from 25 HP to 0 HP.
- **Four Suits**: Pyre (Damage), Verdant (Heal/Drain), Tide (Tempo/Draw/Sap), Bastion (Ward/Bash).
- **Resonance**: Play a card matching the Center Arena's active suit to trigger its Resonance bonus (`Pyre: +2 Dmg`, `Verdant: +2 Heal`, `Tide: Draw 1`, `Bastion: +3 Ward`).
- **Counter-Break**: Vespera telegraphs her next lead card (`NEXT LEAD`). Play its Counter Suit (`Pyre > Verdant > Tide > Bastion > Pyre`) to deal **+3 Bonus Damage** and shatter half of her Ward.
- **Cycle `[C]`**: Once per turn, discard 1 card to gain `+1 Mana` and draw 1 card.

## Run Locally
```bash
node serve.ts
```
Open `http://localhost:8080` in a desktop browser.
