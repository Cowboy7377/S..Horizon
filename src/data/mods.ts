import { DimensionShowcase, ModCategory, ModItem } from '../types';

export const BRAND_NAME = 'ShatteredHorizon';
export const BRAND_TAG = 'SH';
export const SERVER_IP = 'shatteredhorizon.kingsnetwork.uk';
export const SERVER_PORT = '25565 (Default)';
export const SISTER_SERVER_URL = 'https://spearedhorizon.lovable.app';
export const OWNER_EMAIL = 'freddy.scribner9090@gmail.com';
export const OWNER_USERNAME = 'cowboy';

export const ART_ASSETS = {
  icon: '/src/assets/images/shattered_icon_red_1798327102962.jpg',
  hero: '/src/assets/images/hero_red_citadel_1798327102823.jpg',
  overworld: '/src/assets/images/world_overworld_red_1798327101844.jpg',
  nether: '/src/assets/images/world_nether_red_1798327103588.jpg',
  end: '/src/assets/images/world_end_red_1798327103383.jpg',
  join: '/src/assets/images/join_rules_red_1798327107185.jpg',
  rules: '/src/assets/images/join_rules_red_1798327107185.jpg',
};

export const MOD_CATEGORIES: ('All' | ModCategory)[] = [
  'All',
  'Worldgen & Biomes',
  'Structures',
  'Loot & Enchanting',
  'Villagers & Gameplay',
  'Performance & Core',
];

export const ALL_MODS: ModItem[] = [
  { id: 1, name: 'Better Server Sleep', category: 'Villagers & Gameplay', description: 'Skip the night smoothly without waiting on every player online.' },
  { id: 2, name: 'Better Snowy Biome', category: 'Worldgen & Biomes', description: 'Richer frosted forests, ice spires, and snowy terrain details.' },
  { id: 3, name: 'Better Trial Loot', category: 'Loot & Enchanting', description: 'Rebalanced vaults and trial chests with more rewarding survival drops.' },
  { id: 4, name: 'Bliss Dragon Egg', category: 'Loot & Enchanting', description: 'Turns the Ender Dragon egg into a worthy endgame trophy with perks.' },
  { id: 5, name: 'Bonemeal Sugarcane', category: 'Villagers & Gameplay', description: 'Allows bonemeal to accelerate sugarcane growth for faster farms.' },
  { id: 6, name: 'Chamber Extra Biomes', category: 'Worldgen & Biomes', description: 'Adds fresh biome variations and environmental variety across the world.' },
  { id: 7, name: 'Cheaper Gapples', category: 'Loot & Enchanting', description: 'Streamlined crafting cost for golden apples to keep combat brisk.' },
  { id: 8, name: 'Cloth Config', category: 'Performance & Core', description: 'Shared configuration library powering mod settings on the server.' },
  { id: 9, name: 'Clumps', category: 'Performance & Core', description: 'Merges nearby XP orbs into single clusters to prevent farm lag.' },
  { id: 10, name: 'Collective', category: 'Performance & Core', description: 'Common utility library required by gameplay and villager mods.' },
  { id: 11, name: "Conure's Graves", category: 'Villagers & Gameplay', description: 'Drops a protected grave on death so loot does not scatter into lava.' },
  { id: 12, name: 'CoreLib', category: 'Performance & Core', description: 'Core backend dependency supporting server-side mod compatibility.' },
  { id: 13, name: 'Cristel Lib', category: 'Performance & Core', description: 'Structure configuration engine coordinating worldgen spacing cleanly.' },
  { id: 14, name: 'Dungeons and Taverns', category: 'Structures', description: 'Scatters sprawling keeps, roadside taverns, and hidden dungeons worldwide.' },
  { id: 15, name: 'Dungeons and Taverns Trial Chamber Overhaul', category: 'Structures', description: 'Expands Trial Chambers with grander halls, traps, and vaulted loot rooms.' },
  { id: 16, name: 'Easy Auto Cycler', category: 'Villagers & Gameplay', description: 'Simplifies cycling librarian and merchant offers while trading.' },
  { id: 17, name: 'Fabric API', category: 'Performance & Core', description: 'Essential lightweight Fabric hooks powering every server mod.' },
  { id: 18, name: 'FerriteCore', category: 'Performance & Core', description: 'Reduces memory overhead for smooth 24/7 chunk loading and TPS.' },
  { id: 19, name: 'Incendium', category: 'Worldgen & Biomes', description: 'Complete Nether overhaul with volcanic biomes, bosses, and citadels.' },
  { id: 20, name: 'Krypton', category: 'Performance & Core', description: 'Optimizes the Minecraft networking stack for crisp hit registration.' },
  { id: 21, name: "Lio's Overhauled Villages", category: 'Structures', description: 'Rebuilds vanilla villages into larger, richly detailed settlements.' },
  { id: 22, name: 'Lithium', category: 'Performance & Core', description: 'Server-side game logic optimizations preserving vanilla mechanics.' },
  { id: 23, name: 'Lithostitched', category: 'Performance & Core', description: 'Compatibility layer ensuring worldgen mods blend together cleanly.' },
  { id: 24, name: 'Meow Anti-Xray', category: 'Performance & Core', description: 'Hides underground ores from X-ray texture packs and cheat clients.' },
  { id: 25, name: "Moog's End Structures", category: 'Structures', description: 'Adds towering void forts, ruins, and shipwrecks across the outer End.' },
  { id: 26, name: "Moog's Fortress Reimagined", category: 'Structures', description: 'Transforms Nether Fortresses into menacing lava-spanning citadels.' },
  { id: 27, name: "Moog's Mineshafts Reimagined", category: 'Structures', description: 'Deepens abandoned mineshafts with branching caverns and rail networks.' },
  { id: 28, name: "Moog's Missing Villages", category: 'Structures', description: 'Populates neglected biomes with themed village architecture.' },
  { id: 29, name: "Moog's Nether Structures", category: 'Structures', description: 'Populates Nether wastes and ridges with fortified outposts and shrines.' },
  { id: 30, name: "Moog's Ocean Structures", category: 'Structures', description: 'Dotted reefs, sunken ruins, and sea towers waiting under the waves.' },
  { id: 31, name: "Moog's Paths", category: 'Worldgen & Biomes', description: 'Connects explored landmarks with scenic trails and stone waymarkers.' },
  { id: 32, name: "Moog's Soaring Structures", category: 'Structures', description: 'Floating sky islands, airships, and high-altitude sanctuaries overhead.' },
  { id: 33, name: "Moog's Structure Lib", category: 'Performance & Core', description: 'Shared placement library for Moog’s suite of dimension structures.' },
  { id: 34, name: "Moog's Temples Reimagined", category: 'Structures', description: 'Bigger jungle and desert temples stacked with puzzles and treasure.' },
  { id: 35, name: "Moog's Voyager Structures", category: 'Structures', description: 'Adds camps, docks, watchtowers, and ruins along exploration routes.' },
  { id: 36, name: 'More Enchantments', category: 'Loot & Enchanting', description: 'Introduces extra vanilla-style enchantments for gear and weapons.' },
  { id: 37, name: 'No Enchant Command Limit', category: 'Loot & Enchanting', description: 'Removes arbitrary level caps on enchantment combinations and commands.' },
  { id: 38, name: 'Nullscape', category: 'Worldgen & Biomes', description: 'Reshapes the End into dramatic floating arches, chasms, and spires.' },
  { id: 39, name: 'String Dupers Return', category: 'Villagers & Gameplay', description: 'Restores classic string duper mechanics for survival builders and farms.' },
  { id: 40, name: 'Towns and Towers (t_and_t)', category: 'Structures', description: 'Expands pillager outposts, ships, and biome villages into distinct styles.' },
  { id: 41, name: 'Terralith', category: 'Worldgen & Biomes', description: 'Overhauls the Overworld with 85+ biomes using purely vanilla blocks.' },
  { id: 42, name: 'Too Expensive Removed', category: 'Loot & Enchanting', description: 'Lets you keep repairing and upgrading gear at an anvil indefinitely.' },
  { id: 43, name: 'Trade Cycling', category: 'Villagers & Gameplay', description: 'Quickly re-roll unemployed or fresh villager trades without breaking blocks.' },
  { id: 44, name: 'ViaBackwards', category: 'Performance & Core', description: 'Allows older Minecraft Java clients to connect seamlessly.' },
  { id: 45, name: 'ViaFabric', category: 'Performance & Core', description: 'Cross-version Java protocol bridge for smooth player access.' },
  { id: 46, name: 'Villager Pickup', category: 'Villagers & Gameplay', description: 'Pick up and relocate villagers directly when building trading halls.' },
  { id: 47, name: 'Villager Names', category: 'Villagers & Gameplay', description: 'Gives every villager a distinct name to bring bases and towns to life.' },
];

export const DIMENSION_SHOWCASES: DimensionShowcase[] = [
  {
    index: '01',
    id: 'overworld',
    dimension: 'Overworld',
    title: 'Castles, Overhauled Terrain & Reimagined Villages',
    description:
      'Explore towering alpine ridges, dramatic cliffside castles, floating sky islands, and completely reworked dungeons and villages built entirely out of vanilla blocks.',
    deepLore:
      'From jagged obsidian valleys to soaring sky sanctuaries overhead, every horizon hides handcrafted forts, expanded Trial Chambers, and winding stone roads linking settled biomes together.',
    imageUrl: ART_ASSETS.overworld,
    highlights: ['85+ vanilla-block biomes', 'Sky islands & keeps', 'Overhauled Trial Chambers'],
    mods: [
      'Terralith',
      'Chamber Extra Biomes',
      'Better Snowy Biome',
      'Dungeons and Taverns',
      'Dungeons and Taverns Trial Chamber Overhaul',
      "Lio's Overhauled Villages",
      "Moog's Mineshafts Reimagined",
      "Moog's Missing Villages",
      "Moog's Ocean Structures",
      "Moog's Paths",
      "Moog's Soaring Structures",
      "Moog's Temples Reimagined",
      "Moog's Voyager Structures",
      'Towns and Towers (t_and_t)',
    ],
  },
  {
    index: '02',
    id: 'nether',
    dimension: 'Nether',
    title: 'Fortress Cities & Bastion Ruins Over Lava',
    description:
      'Descend into reshaped volcanic biomes, lethal boss encounters, and colossal Nether fortresses and fortified outposts arching high across open lava seas.',
    deepLore:
      'Incendium turns the Nether into an unforgiving frontier of charred blackstone citadels, crimson crystal spires, and guarded vaults packed with high-tier gear worth fighting through.',
    imageUrl: ART_ASSETS.nether,
    highlights: ['Rebuilt volcanic biomes', 'Citadel fortresses', 'Custom boss encounters'],
    mods: ['Incendium', "Moog's Fortress Reimagined", "Moog's Nether Structures"],
  },
  {
    index: '03',
    id: 'end',
    dimension: 'End',
    title: 'Towering Void Spires & Worthy Dragon Loot',
    description:
      'Venture beyond the outer ring through shattered void arches, colossal crystal spires, and deep structures crowned by an upgraded Dragon Egg reward.',
    deepLore:
      'Nullscape carves massive vertical chasms and hovering obsidian monoliths linked by blazing crimson beams while Bliss Dragon Egg makes holding the trophy genuinely transformative.',
    imageUrl: ART_ASSETS.end,
    highlights: ['Dramatic void terrain', 'Deep End ruins', 'Enhanced Dragon Egg'],
    mods: ['Nullscape', "Moog's End Structures", 'Bliss Dragon Egg'],
  },
];
