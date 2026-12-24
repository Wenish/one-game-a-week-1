# What was there before

All 101 creatures as they were on 24 December 2026, before the new pipeline. Seen one by one in the review room, measured from `public/assets/models.bin`.

![The first half](images/before-1.webp)
![The second half](images/before-2.webp)

(Storm Jelly, Rocket Kettle and Telescope Heron are already the new ones in these pictures.)

## What holds them back

| Fault | Where it comes from |
|---|---|
| Everything looks like the same soft clay | `sculpt.ts` melts balls, cones and tubes into one skin. It can't make an edge, a plate or a socket |
| Color is a wash, without light or wear | Color is stored per point. There is no texture |
| 36 of 101 look like toys | Round eyes with pupils, ball heads, stick legs. The 60 redesigned in the change before are fiercer but have the same surface |
| Creatures move as one stiff piece | One mesh without any information about what could move |
| Heavy for what they show | 2,766 to 16,576 points each, 7,001 on average. All of them load before the game starts: 7.6 MB |

**Worth keeping:** the ideas. Names, props and jokes (a heron with a telescope, a crab with mortars) are good, and the players know them. The new models keep what a creature *is*.

## Where creatures are used

| Place | File | What it needs |
|---|---|---|
| Match table | `src/client/scene.ts` | `buildModel(id)`, a `Container3D` whose children are `Mesh3D`: `setFlash` and `dissolve` swap their material |
| Showdown, hits, Deny, swarm, finisher | `scene.ts`, `denial.ts`, `swarm.ts` | Height below 1.46. `dissolve` burns from the top down in the model's own space |
| Cards | `scripts/art/illustrate.mjs` → `public/assets/cards` | The full sculpture as `.ply` |
| Café shelf | `src/client/cafeParts.ts` | Rocket Kettle, still the old parts |
| Trick scenes on cards | `scripts/art/scenes.ts` | Thornlings, still the old parts |
| Cover picture | `scripts/cover/cover.ts` | Canopy Titan, Night Owl, Kiln Drake. Only remade when asked |

Rocket Kettle is Gear: in a match it is a ring around a monster, never a model.

## All of them

"Toy" and "soft" are judged by eye. Effort is for a new model: small, medium or large.

| Id | Name | Group | Points | Tall | Verdict | Effort |
|---|---|---|---|---|---|---|
| `cindra-m1` | Cinderling | B | 7,514 | 1.2 | Idea is good, form is soft | medium |
| `cindra-m2` | Cinderfang | E | 10,668 | 1.19 | Idea is good, form is soft | medium |
| `cindra-m4` | Furnace Golem | B | 8,288 | 1.47 | Idea is good, form is soft | large |
| `cindra-m6` | Kiln Drake | C | 3,187 | 1.06 | Toy: design it again | medium |
| `cindra-g` | Rocket Kettle | B | 10,399 | 1 | Idea is good, form is soft | golden |
| `vitrix-m1` | Tidewisp | A | 5,215 | 1.14 | Idea is good, form is soft | medium |
| `vitrix-m2` | Glass Ray | A | 2,974 | 0.66 | Toy: design it again | medium |
| `vitrix-m4` | Storm Jelly | A | 16,221 | 1.18 | Toy: design it again | golden |
| `vitrix-m6` | Tempest Leviathan | A | 7,257 | 1.11 | Idea is good, form is soft | large |
| `mosshara-m1` | Thornling | B | 7,262 | 1.18 | Idea is good, form is soft | medium |
| `mosshara-m2` | Briarshell | D | 4,620 | 1.04 | Idea is good, form is soft | medium |
| `mosshara-m4` | Fern Stag | E | 3,310 | 1.19 | Toy: design it again | medium |
| `mosshara-m6` | Canopy Titan | B | 4,349 | 1.19 | Toy: design it again | medium |
| `mosshara-m4b` | Space Unicorn | E | 5,511 | 1.23 | Toy: design it again | medium |
| `nocthra-m1` | Shadeling | F | 5,457 | 1.1 | Idea is good, form is soft | medium |
| `nocthra-m2` | Dusk Crab | D | 5,843 | 0.78 | Idea is good, form is soft | medium |
| `nocthra-m4` | Night Owl | C | 11,796 | 1.31 | Idea is good, form is soft | medium |
| `nocthra-m6` | Eclipse Tortoise | D | 4,648 | 1.05 | Toy: design it again | medium |
| `cafe-m2` | Sugarglass Stalker | E | 7,952 | 1 | Idea is good, form is soft | medium |
| `cafe-m3` | Kettle Hound | E | 9,256 | 1.39 | Idea is good, form is soft | medium |
| `cafe-m5` | Crescent Ram | E | 6,499 | 1.03 | Idea is good, form is soft | medium |
| `cafe-m6` | Torte Colossus | B | 7,780 | 1.45 | Idea is good, form is soft | medium |
| `cindra-match` | Match Fiend | B | 7,103 | 1.42 | Idea is good, form is soft | medium |
| `cindra-toad` | Blastback Toad | D | 9,710 | 1.02 | Idea is good, form is soft | medium |
| `cindra-boar` | Cinder Boar | E | 4,528 | 0.9 | Toy: design it again | medium |
| `cindra-rooster` | Pepper Rooster | C | 4,825 | 1.1 | Toy: design it again | medium |
| `cindra-bull` | Caldera Bull | E | 4,678 | 1.05 | Toy: design it again | medium |
| `cindra-phoenix` | Comet Phoenix | C | 3,622 | 1.16 | Toy: design it again | large |
| `cindra-rhino` | Solar Rhino | E | 4,802 | 1.21 | Toy: design it again | medium |
| `vitrix-shrimp` | Volt Mantis | C | 6,662 | 1.21 | Idea is good, form is soft | medium |
| `vitrix-seal` | Frostfang Seal | A | 6,025 | 1.1 | Idea is good, form is soft | medium |
| `vitrix-heron` | Telescope Heron | C | 16,576 | 1.29 | Idea is good, form is soft | golden |
| `vitrix-eel` | Undertow Eel | A | 3,814 | 1.16 | Toy: design it again | medium |
| `vitrix-kraken` | Library Kraken | A | 4,812 | 1.21 | Toy: design it again | medium |
| `mosshara-cub` | Clover Wolf | E | 10,034 | 1 | Idea is good, form is soft | medium |
| `mosshara-slug` | Rotbloom Crawler | D | 7,945 | 1.17 | Idea is good, form is soft | medium |
| `mosshara-squirrel` | Seed Raider | F | 10,171 | 1.22 | Idea is good, form is soft | medium |
| `mosshara-newt` | Rain Shaman | F | 9,264 | 1.24 | Idea is good, form is soft | medium |
| `mosshara-ladybug` | Solar Ladybug | C | 5,088 | 0.93 | Toy: design it again | medium |
| `mosshara-marshal` | Bramble Marshal | F | 4,540 | 1.05 | Toy: design it again | medium |
| `mosshara-queen` | Mushroom Queen | D | 4,356 | 1.17 | Toy: design it again | medium |
| `mosshara-bear` | Great Grove Bear | B | 5,112 | 1.21 | Toy: design it again | medium |
| `nocthra-moth` | Gloom Moth | C | 3,364 | 1.1 | Toy: design it again | medium |
| `nocthra-cat` | Umbra Cat | E | 4,256 | 1.06 | Toy: design it again | medium |
| `nocthra-bat` | Siphon Bat | C | 2,766 | 1.04 | Toy: design it again | medium |
| `nocthra-angler` | Abyss Angler | A | 4,408 | 1.1 | Toy: design it again | medium |
| `nocthra-raccoon` | Midnight Raccoon | F | 3,736 | 1.05 | Toy: design it again | medium |
| `nocthra-ferry` | Nebula Ferryman | F | 3,595 | 1.09 | Toy: design it again | medium |
| `cindra-ferret` | Fusefang | E | 6,957 | 1.14 | Idea is good, form is soft | medium |
| `cindra-mole` | Magma Mauler | B | 7,454 | 1.05 | Idea is good, form is soft | medium |
| `cindra-lynx` | Lava Lynx | E | 6,469 | 1.14 | Idea is good, form is soft | medium |
| `cindra-hyena` | Ember Hyena | E | 4,431 | 1.12 | Toy: design it again | medium |
| `cindra-newt` | Siege Salamander | E | 4,344 | 1.23 | Toy: design it again | medium |
| `cindra-wyvern` | Nova Wyvern | C | 4,914 | 1.25 | Toy: design it again | large |
| `cindra-skull` | Deathskull in Space Wood | B | 10,292 | 1.1 | Artist's design: keep the form, new surface | small |
| `mosshara-bee` | Pollen Hornet | C | 5,849 | 1.19 | Idea is good, form is soft | medium |
| `mosshara-badger` | Root Ravager | B | 7,132 | 1.25 | Idea is good, form is soft | medium |
| `mosshara-ram` | Thicket Ram | E | 5,033 | 0.98 | Toy: design it again | medium |
| `mosshara-keeper` | Orchard Reaper | F | 8,227 | 1.3 | Idea is good, form is soft | medium |
| `mosshara-elk` | Lantern Elk | E | 5,257 | 1.17 | Toy: design it again | medium |
| `mosshara-oak` | Grandmother Oak | D | 4,111 | 1.31 | Toy: design it again | large |
| `vitrix-minnow` | Blink Barracuda | A | 5,346 | 1.09 | Idea is good, form is soft | medium |
| `vitrix-turtle` | Prism Snapper | D | 6,610 | 0.92 | Idea is good, form is soft | medium |
| `vitrix-squid` | Tractor Squid | A | 3,848 | 1.16 | Toy: design it again | medium |
| `vitrix-ray` | Umbrella Ray | A | 3,212 | 1.03 | Toy: design it again | medium |
| `vitrix-manta` | Gravity Manta | A | 5,860 | 1.1 | Toy: design it again | medium |
| `nocthra-slime` | Ink Horror | A | 6,307 | 1.07 | Idea is good, form is soft | medium |
| `nocthra-hedgehog` | Hexquill | D | 9,451 | 0.97 | Idea is good, form is soft | medium |
| `nocthra-jackal` | Dusk Jackal | E | 3,343 | 1.09 | Idea is good, form is soft | medium |
| `nocthra-spider` | Puppet Spider | C | 6,090 | 1.03 | Toy: design it again | medium |
| `nocthra-moose` | Mourning Moose | E | 4,948 | 1.23 | Toy: design it again | medium |
| `nocthra-empress` | Midnight Empress | C | 5,506 | 1.3 | Toy: design it again | large |
| `cindra-gecko` | Scorch Lizard | E | 6,767 | 0.86 | Idea is good, form is soft | medium |
| `cindra-wombat` | Bellows Brute | B | 10,160 | 1.24 | Idea is good, form is soft | medium |
| `cindra-crab` | Mortar Crab | D | 6,836 | 1.22 | Idea is good, form is soft | medium |
| `cindra-goat` | Pyrehorn | E | 8,945 | 1.43 | Idea is good, form is soft | medium |
| `cindra-stoat` | Ember Archer | F | 8,234 | 1.19 | Idea is good, form is soft | large |
| `cindra-buffalo` | Warpyre Bison | E | 7,350 | 1.39 | Idea is good, form is soft | large |
| `cindra-hydra` | Magma Hydra | F | 8,143 | 1.35 | Idea is good, form is soft | large |
| `vitrix-penguin` | Star Gondolier | F | 8,177 | 1.16 | Idea is good, form is soft | medium |
| `vitrix-walrus` | Tusk Warden | B | 6,992 | 1.16 | Idea is good, form is soft | medium |
| `vitrix-dolphin` | Sonar Orca | A | 4,018 | 1.15 | Idea is good, form is soft | medium |
| `vitrix-puffin` | Gale Raptor | C | 12,242 | 1.31 | Idea is good, form is soft | medium |
| `vitrix-hermit` | Beacon Hermit | D | 8,235 | 1.27 | Idea is good, form is soft | large |
| `vitrix-octopus` | Chronarch | A | 10,585 | 1.37 | Idea is good, form is soft | large |
| `vitrix-narwhal` | Echo Lancer | A | 5,932 | 1.35 | Idea is good, form is soft | medium |
| `mosshara-wren` | Leafwing Kestrel | C | 11,454 | 1.3 | Idea is good, form is soft | medium |
| `mosshara-capybara` | Cauldron Druid | F | 10,282 | 1.37 | Idea is good, form is soft | medium |
| `mosshara-rabbit` | Briar Hare | E | 7,710 | 1.37 | Idea is good, form is soft | medium |
| `mosshara-goose` | Thorn Swan | C | 8,466 | 1.38 | Idea is good, form is soft | medium |
| `mosshara-hive` | Hivelord | D | 8,145 | 1.29 | Idea is good, form is soft | large |
| `mosshara-yak` | Bramble Behemoth | E | 9,298 | 1.21 | Idea is good, form is soft | medium |
| `mosshara-sloth` | Terrarium Sage | F | 10,922 | 1.06 | Idea is good, form is soft | large |
| `nocthra-rat` | Candle Acolyte | F | 11,031 | 1.38 | Idea is good, form is soft | medium |
| `nocthra-possum` | Soul Broker | F | 11,011 | 1.13 | Idea is good, form is soft | medium |
| `nocthra-hen` | Jinx Raven | C | 11,518 | 1.3 | Idea is good, form is soft | medium |
| `nocthra-gopher` | Gravedigger | F | 5,131 | 1.27 | Idea is good, form is soft | medium |
| `nocthra-sheep` | Sandman Ram | E | 6,542 | 1.39 | Idea is good, form is soft | medium |
| `nocthra-vole` | Velvet Count | F | 9,620 | 1.17 | Idea is good, form is soft | medium |
| `nocthra-magpie` | Magpie Baron | F | 9,214 | 1.37 | Idea is good, form is soft | large |
| `cafe-barista` | Red Panda Ronin | F | 11,443 | 1.43 | Idea is good, form is soft | large |

Groups: **A** jellies, floating, serpents and sea creatures, **B** machines, golems and brutes, **C** birds, winged and insects, **D** plants, crystals and shelled, **E** four-legged hunters and heavy beasts, **F** hooded figures, multi-headed and rare ones.
