# Lantern Wardens

A 3D open-world game that runs in Chrome. It works without internet. Only the title font needs a connection; offline, a standard font is used.

## Start the game

The game needs a small local server. Opening `index.html` directly will not work, because Chrome blocks game files opened from disk.

**Mac**

1. Open Terminal in this folder.
2. Run `python3 server.py`.
3. Chrome opens the game. If another browser opens, copy the address into Chrome.

You can also double-click `start-mac.command`. If macOS blocks it, use the Terminal steps.

**Windows:** install Python 3, then double-click `start-windows.bat`.

**Without Python:** run one of these inside the `game` folder, then open the address it shows.

    npx serve
    php -S localhost:8080

## Controls

| Key | Action |
|---|---|
| W A S D, Shift | Move, sprint |
| Mouse, left, right | Look, fire, aim or block |
| Space, Space twice | Jump, fly (C goes down) |
| V | First or third person |
| 1, 2, 3 | Gun, harpoon, blade |
| R, F, Q | Reload, quick slash, dodge |
| X, G | Special power, ship attack |
| H | Board or leave your ship |
| R, F, G (flying) | Broadside, torpedoes, launch fighters |
| K | Command view: time slows, you look down on the battle and order the squad, war-walkers and fleet (follow, hold, charge, move, attack), and build soldiers, walkers and ships |
| Z | Royal blast: a bolt that blows craters in hills. Craters are saved forever (not in towns or palaces) |
| J | Take control of the nearest of your war-walkers, soldiers, or (while flying) escort ships; J again returns to your king |
| E (in a throne room) | Speak with a king, or hold court on your own throne |
| M | Star map: warp, war, army, upgrades |
| T | Command your fleet |
| B | Build mode: walls, gun towers, lanterns, forges (on land you hold) |
| E | Talk, relight, raise your banner |
| Esc | Pause and graphics settings |

## Kingdoms, peoples and demons (open world)

- **Ten planets.** Besides the human and machine worlds there are Gnashmire (Goblins), Silverwood (Elves) and Cogholm (Gnomes).
- **Eight peoples.** The four human orders, the Machines, Goblins, Elves and Gnomes. Each has its own government, wise one, chief mechanic, soldiers and one special rule. Open the star map (M) and press **About** next to a kingdom to read them.
- **A living war.** While you play, every people grows, turns some of its people into soldiers, builds ships, and makes war or peace with the others. Planets change hands, and a people that loses everything hides and tries to win its home back. News appears on screen and on the star map.
- **Open land.** No planet ends at its town any more. The ground continues for 6 km in every direction (it used to stop at about 290 m), on foot or by ship. Rocks, trees and small hamlets appear as you travel, and they are the same every time you come back. The map (M) shows the land around you.
- **You are a king.** Your warden stands twice the height of ordinary people and wears a crown. Every other kingdom has its own king or queen.
- **Palaces.** Each kingdom's home world has a futuristic royal palace: a round domed throne hall with sweeping fins, a crown of spires in that people's own style, glass towers ribbed with light and hovering craft. Inside, curved ribs meet under a glowing dome, and a stair between twisting pillars leads to the throne and a great orb.
- **Palaces can fall.** Shells, broadsides, torpedoes, missiles and the royal blast wear a palace down and set it burning. Firing on a neutral palace means war. When it falls it collapses in a chain of explosions; a king inside dies and his people surrender. The ruins stay for about 15 minutes, until a new ruler rebuilds.
- **Battles between kingdoms.** When one people attacks the planet you are on, both armies appear and fight each other. Rival war bands also clash in the wilds. Watch, or join a side by attacking the other, which means war with them.
- **Ranks.** Soldiers rise through five ranks: Recruit and Soldier carry guns; Knight, Knight-Captain and Champion are bigger, carry blades and hit harder. Your squad (up to ten) earns ranks from foes that fall near them, and recruits are the children of your kingdom grown up. Soldiers can now fall in battle.
- **Voices.** Kings, elders, captains and story characters speak their lines with the voices built into your computer, each with its own voice, pitch and pace. Turn them off under Voices in the pause menu.
- **Free will.** Your soldiers and war-walkers roam the area and fight what they find instead of trailing behind you. Order them to follow, hold, charge, move or attack in the command view (K).
- **Armies.** Every kingdom fields 10,000 soldiers, 1,000 knights, 100 war-walkers and 5 warships besides the royal flagship. Part of an army fights on screen; while reserves last, reinforcement waves march in, and every kill thins the real army. Kings and queens lead their garrisons and some war bands into battle; when one falls, that people surrenders. Warships are solid, and ramming one does damage.
- **War-walkers.** A Champion who falls rises again inside a giant walking war machine with a cannon arm, a blade arm and missile pods. Yours follow your orders (T) or you can drive one (J). Enemy champions return as walkers too.
- **Town life.** Townsfolk walk about their errands and children run and play in the squares; Goblin, Elf and Gnome towns now have people too.
- **Land and work.** What people do depends on the land: smiths on the lava world, ice miners on the frozen one, shipwrights on the salt flats. Metal-rich lands build ships faster.
- **Four hungers of the warp.** Dread feeds on fear, Sorrow on grief, Envy on envy and Pride on pride. What you feel in play decides which kind hunts you in the warp. Long, bitter battles can open a rift on a planet.
- **The Sundering.** A few minutes into an open-world game, a cutscene plays: one order's captain listens to the warp and turns on a brother. That order becomes the Oathbroken, an enemy of everyone.

## Code map (`game/js`)

| File | What it holds |
|---|---|
| `main.js` | Game loop, player, camera, weapons, screen |
| `modes.js` | Story engine, war, fleets, ships, warp |
| `stories.js` | All story text, choices, endings, weather moods |
| `orders.js` | The four Wardens, their stats, blades and colonies |
| `planets.js` | Shape and scenery of each planet |
| `world.js` | Terrain, sea, grass, collisions, the Drowned Coast |
| `colonies.js` | Colony buildings and people |
| `army.js` | Soldier ranks and the war-walkers |
| `palaces.js` | Palaces, great halls and kings |
| `navy.js` | Gothic warships: hulls, turrets, broadsides, torpedoes, fighters, burning damage and merchant haulers |
| `rig.js` | Character movement, cloth, machine legs |
| `bases.js` | Buildings you and the enemy raise: health, damage, collapse, towers, enemy forts |
| `grade.js` | Cinematic color grade applied after bloom |
| `kingdoms.js` | Every people: government, wise one, chief mechanic, soldiers and special rule. The background war between them, what each land produces, and the four kinds of warp demons |
| `kit.js`, `sky.js`, `fx.js`, `sound.js` | Materials, sky, effects, sound |

Easy things to change first: health, speed and gun damage in `orders.js`, and story text in `stories.js`.

`model-tools` has the Python scripts that made the characters and textures. You only need them to change the models. They need numpy, scipy, scikit-image, fast-simplification and pillow, and they expect a `src` folder beside them for their output.

## Put it on a website

Upload everything inside the `game` folder to any static web host. There is no build step and no database. Progress is saved in each player's browser.

## Credits

The game uses Three.js (MIT license, see `game/lib/THREE-LICENSE.txt`) and the Grenze fonts from Google Fonts. Sound effects in `game/sounds` are from Kenney's Impact Sounds, RPG Audio and Sci-fi Sounds packs (www.kenney.nl, CC0, see `game/sounds/LICENSE-Kenney-CC0.txt`).
