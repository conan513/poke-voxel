// Auto-generated from official Cobblemon species JSONs (gitlab.com/cable-mc/cobblemon)
export interface SpeciesDefinition {
  slug: string;
  dexNumber: number;
  name: string;
  primaryType: string;
  secondaryType: string | null;
  baseStats: {
    hp: number;
    attack: number;
    defence: number;
    specialAttack: number;
    specialDefence: number;
    speed: number;
  };
  catchRate: number;
  baseExperienceYield: number;
  baseScale: number;
  hitbox: { width: number; height: number; fixed?: boolean };
  levelMoves: { level: number; move: string }[];
}

export const SPECIES_LIST: SpeciesDefinition[] = [
  {
    "slug": "bulbasaur",
    "dexNumber": 1,
    "name": "Bulbasaur",
    "primaryType": "grass",
    "secondaryType": "poison",
    "baseStats": {
      "hp": 45,
      "attack": 49,
      "defence": 49,
      "specialAttack": 65,
      "specialDefence": 65,
      "speed": 45
    },
    "catchRate": 45,
    "baseExperienceYield": 64,
    "baseScale": 0.85,
    "hitbox": {
      "width": 0.7,
      "height": 0.8,
      "fixed": false
    },
    "levelMoves": [
      {
        "level": 1,
        "move": "tackle"
      },
      {
        "level": 1,
        "move": "growl"
      },
      {
        "level": 3,
        "move": "vinewhip"
      },
      {
        "level": 6,
        "move": "growth"
      },
      {
        "level": 9,
        "move": "leechseed"
      },
      {
        "level": 12,
        "move": "razorleaf"
      },
      {
        "level": 15,
        "move": "poisonpowder"
      },
      {
        "level": 15,
        "move": "sleeppowder"
      },
      {
        "level": 18,
        "move": "seedbomb"
      },
      {
        "level": 21,
        "move": "takedown"
      },
      {
        "level": 24,
        "move": "sweetscent"
      },
      {
        "level": 27,
        "move": "synthesis"
      },
      {
        "level": 30,
        "move": "worryseed"
      },
      {
        "level": 33,
        "move": "powerwhip"
      },
      {
        "level": 36,
        "move": "solarbeam"
      }
    ]
  },
  {
    "slug": "charmander",
    "dexNumber": 4,
    "name": "Charmander",
    "primaryType": "fire",
    "secondaryType": null,
    "baseStats": {
      "hp": 39,
      "attack": 52,
      "defence": 43,
      "specialAttack": 60,
      "specialDefence": 50,
      "speed": 65
    },
    "catchRate": 45,
    "baseExperienceYield": 62,
    "baseScale": 0.625,
    "hitbox": {
      "width": 0.8,
      "height": 1.3,
      "fixed": false
    },
    "levelMoves": [
      {
        "level": 1,
        "move": "scratch"
      },
      {
        "level": 1,
        "move": "growl"
      },
      {
        "level": 4,
        "move": "ember"
      },
      {
        "level": 8,
        "move": "smokescreen"
      },
      {
        "level": 12,
        "move": "dragonbreath"
      },
      {
        "level": 17,
        "move": "firefang"
      },
      {
        "level": 20,
        "move": "slash"
      },
      {
        "level": 24,
        "move": "flamethrower"
      },
      {
        "level": 28,
        "move": "flameburst"
      },
      {
        "level": 32,
        "move": "firespin"
      },
      {
        "level": 36,
        "move": "inferno"
      },
      {
        "level": 40,
        "move": "flareblitz"
      }
    ]
  },
  {
    "slug": "squirtle",
    "dexNumber": 7,
    "name": "Squirtle",
    "primaryType": "water",
    "secondaryType": null,
    "baseStats": {
      "hp": 44,
      "attack": 48,
      "defence": 65,
      "specialAttack": 50,
      "specialDefence": 64,
      "speed": 43
    },
    "catchRate": 45,
    "baseExperienceYield": 63,
    "baseScale": 0.7,
    "hitbox": {
      "width": 0.7,
      "height": 1.2,
      "fixed": false
    },
    "levelMoves": [
      {
        "level": 1,
        "move": "tackle"
      },
      {
        "level": 1,
        "move": "tailwhip"
      },
      {
        "level": 1,
        "move": "bubble"
      },
      {
        "level": 3,
        "move": "watergun"
      },
      {
        "level": 6,
        "move": "withdraw"
      },
      {
        "level": 9,
        "move": "rapidspin"
      },
      {
        "level": 12,
        "move": "bite"
      },
      {
        "level": 15,
        "move": "waterpulse"
      },
      {
        "level": 18,
        "move": "protect"
      },
      {
        "level": 21,
        "move": "raindance"
      },
      {
        "level": 24,
        "move": "aquatail"
      },
      {
        "level": 27,
        "move": "shellsmash"
      },
      {
        "level": 30,
        "move": "irondefense"
      },
      {
        "level": 33,
        "move": "hydropump"
      },
      {
        "level": 36,
        "move": "skullbash"
      }
    ]
  },
  {
    "slug": "caterpie",
    "dexNumber": 10,
    "name": "Caterpie",
    "primaryType": "bug",
    "secondaryType": null,
    "baseStats": {
      "hp": 45,
      "attack": 30,
      "defence": 35,
      "specialAttack": 20,
      "specialDefence": 20,
      "speed": 45
    },
    "catchRate": 255,
    "baseExperienceYield": 39,
    "baseScale": 0.5,
    "hitbox": {
      "width": 0.8,
      "height": 0.6,
      "fixed": false
    },
    "levelMoves": [
      {
        "level": 1,
        "move": "tackle"
      },
      {
        "level": 1,
        "move": "stringshot"
      },
      {
        "level": 9,
        "move": "bugbite"
      }
    ]
  },
  {
    "slug": "pidgey",
    "dexNumber": 16,
    "name": "Pidgey",
    "primaryType": "normal",
    "secondaryType": "flying",
    "baseStats": {
      "hp": 40,
      "attack": 45,
      "defence": 40,
      "specialAttack": 35,
      "specialDefence": 35,
      "speed": 56
    },
    "catchRate": 255,
    "baseExperienceYield": 50,
    "baseScale": 0.7,
    "hitbox": {
      "width": 0.5,
      "height": 0.7,
      "fixed": false
    },
    "levelMoves": [
      {
        "level": 1,
        "move": "tackle"
      },
      {
        "level": 5,
        "move": "sandattack"
      },
      {
        "level": 9,
        "move": "gust"
      },
      {
        "level": 13,
        "move": "quickattack"
      },
      {
        "level": 17,
        "move": "whirlwind"
      },
      {
        "level": 21,
        "move": "twister"
      },
      {
        "level": 25,
        "move": "featherdance"
      },
      {
        "level": 29,
        "move": "agility"
      },
      {
        "level": 33,
        "move": "wingattack"
      },
      {
        "level": 37,
        "move": "roost"
      },
      {
        "level": 41,
        "move": "tailwind"
      },
      {
        "level": 45,
        "move": "mirrormove"
      },
      {
        "level": 49,
        "move": "airslash"
      },
      {
        "level": 53,
        "move": "hurricane"
      }
    ]
  },
  {
    "slug": "rattata",
    "dexNumber": 19,
    "name": "Rattata",
    "primaryType": "normal",
    "secondaryType": null,
    "baseStats": {
      "hp": 30,
      "attack": 56,
      "defence": 35,
      "specialAttack": 25,
      "specialDefence": 35,
      "speed": 72
    },
    "catchRate": 255,
    "baseExperienceYield": 51,
    "baseScale": 0.8,
    "hitbox": {
      "width": 0.6,
      "height": 0.5,
      "fixed": false
    },
    "levelMoves": [
      {
        "level": 1,
        "move": "tackle"
      },
      {
        "level": 1,
        "move": "tailwhip"
      },
      {
        "level": 4,
        "move": "quickattack"
      },
      {
        "level": 7,
        "move": "focusenergy"
      },
      {
        "level": 10,
        "move": "bite"
      },
      {
        "level": 13,
        "move": "pursuit"
      },
      {
        "level": 16,
        "move": "hyperfang"
      },
      {
        "level": 19,
        "move": "assurance"
      },
      {
        "level": 22,
        "move": "crunch"
      },
      {
        "level": 25,
        "move": "suckerpunch"
      },
      {
        "level": 28,
        "move": "superfang"
      },
      {
        "level": 31,
        "move": "doubleedge"
      },
      {
        "level": 34,
        "move": "endeavor"
      }
    ]
  },
  {
    "slug": "pikachu",
    "dexNumber": 25,
    "name": "Pikachu",
    "primaryType": "electric",
    "secondaryType": null,
    "baseStats": {
      "hp": 35,
      "attack": 55,
      "defence": 40,
      "specialAttack": 50,
      "specialDefence": 50,
      "speed": 90
    },
    "catchRate": 190,
    "baseExperienceYield": 112,
    "baseScale": 0.5,
    "hitbox": {
      "width": 0.7,
      "height": 1.3,
      "fixed": false
    },
    "levelMoves": [
      {
        "level": 1,
        "move": "thundershock"
      },
      {
        "level": 1,
        "move": "growl"
      },
      {
        "level": 1,
        "move": "tailwhip"
      },
      {
        "level": 1,
        "move": "quickattack"
      },
      {
        "level": 1,
        "move": "slam"
      },
      {
        "level": 1,
        "move": "playnice"
      },
      {
        "level": 1,
        "move": "nuzzle"
      },
      {
        "level": 1,
        "move": "sweetkiss"
      },
      {
        "level": 1,
        "move": "nastyplot"
      },
      {
        "level": 1,
        "move": "charm"
      },
      {
        "level": 4,
        "move": "thunderwave"
      },
      {
        "level": 8,
        "move": "doubleteam"
      },
      {
        "level": 12,
        "move": "electroball"
      },
      {
        "level": 16,
        "move": "feint"
      },
      {
        "level": 20,
        "move": "spark"
      },
      {
        "level": 24,
        "move": "agility"
      },
      {
        "level": 28,
        "move": "irontail"
      },
      {
        "level": 32,
        "move": "discharge"
      },
      {
        "level": 36,
        "move": "thunderbolt"
      },
      {
        "level": 40,
        "move": "lightscreen"
      },
      {
        "level": 44,
        "move": "thunder"
      }
    ]
  },
  {
    "slug": "jigglypuff",
    "dexNumber": 39,
    "name": "Jigglypuff",
    "primaryType": "normal",
    "secondaryType": "fairy",
    "baseStats": {
      "hp": 115,
      "attack": 45,
      "defence": 20,
      "specialAttack": 45,
      "specialDefence": 25,
      "speed": 20
    },
    "catchRate": 170,
    "baseExperienceYield": 95,
    "baseScale": 0.8,
    "hitbox": {
      "width": 0.9,
      "height": 0.9,
      "fixed": false
    },
    "levelMoves": [
      {
        "level": 1,
        "move": "sing"
      },
      {
        "level": 1,
        "move": "defensecurl"
      },
      {
        "level": 1,
        "move": "pound"
      },
      {
        "level": 1,
        "move": "disable"
      },
      {
        "level": 1,
        "move": "doubleslap"
      },
      {
        "level": 1,
        "move": "wakeupslap"
      },
      {
        "level": 1,
        "move": "playnice"
      },
      {
        "level": 1,
        "move": "disarmingvoice"
      },
      {
        "level": 1,
        "move": "sweetkiss"
      },
      {
        "level": 1,
        "move": "charm"
      },
      {
        "level": 1,
        "move": "copycat"
      },
      {
        "level": 4,
        "move": "echoedvoice"
      },
      {
        "level": 8,
        "move": "covet"
      },
      {
        "level": 12,
        "move": "stockpile"
      },
      {
        "level": 12,
        "move": "swallow"
      },
      {
        "level": 12,
        "move": "spitup"
      },
      {
        "level": 16,
        "move": "round"
      },
      {
        "level": 20,
        "move": "rest"
      },
      {
        "level": 24,
        "move": "bodyslam"
      },
      {
        "level": 28,
        "move": "mimic"
      },
      {
        "level": 32,
        "move": "gyroball"
      },
      {
        "level": 36,
        "move": "hypervoice"
      },
      {
        "level": 44,
        "move": "doubleedge"
      }
    ]
  },
  {
    "slug": "oddish",
    "dexNumber": 43,
    "name": "Oddish",
    "primaryType": "grass",
    "secondaryType": "poison",
    "baseStats": {
      "hp": 45,
      "attack": 50,
      "defence": 55,
      "specialAttack": 75,
      "specialDefence": 65,
      "speed": 30
    },
    "catchRate": 255,
    "baseExperienceYield": 64,
    "baseScale": 0.65,
    "hitbox": {
      "width": 0.6,
      "height": 0.7,
      "fixed": false
    },
    "levelMoves": [
      {
        "level": 1,
        "move": "absorb"
      },
      {
        "level": 1,
        "move": "growth"
      },
      {
        "level": 4,
        "move": "acid"
      },
      {
        "level": 8,
        "move": "sweetscent"
      },
      {
        "level": 12,
        "move": "megadrain"
      },
      {
        "level": 14,
        "move": "poisonpowder"
      },
      {
        "level": 16,
        "move": "stunspore"
      },
      {
        "level": 18,
        "move": "sleeppowder"
      },
      {
        "level": 20,
        "move": "gigadrain"
      },
      {
        "level": 24,
        "move": "toxic"
      },
      {
        "level": 28,
        "move": "moonblast"
      },
      {
        "level": 32,
        "move": "grassyterrain"
      },
      {
        "level": 36,
        "move": "moonlight"
      },
      {
        "level": 40,
        "move": "petaldance"
      }
    ]
  },
  {
    "slug": "psyduck",
    "dexNumber": 54,
    "name": "Psyduck",
    "primaryType": "water",
    "secondaryType": null,
    "baseStats": {
      "hp": 50,
      "attack": 52,
      "defence": 48,
      "specialAttack": 65,
      "specialDefence": 50,
      "speed": 55
    },
    "catchRate": 190,
    "baseExperienceYield": 64,
    "baseScale": 0.8,
    "hitbox": {
      "width": 0.8,
      "height": 1,
      "fixed": false
    },
    "levelMoves": [
      {
        "level": 1,
        "move": "watersport"
      },
      {
        "level": 1,
        "move": "scratch"
      },
      {
        "level": 1,
        "move": "tailwhip"
      },
      {
        "level": 1,
        "move": "bubble"
      },
      {
        "level": 3,
        "move": "watergun"
      },
      {
        "level": 6,
        "move": "confusion"
      },
      {
        "level": 9,
        "move": "furyswipes"
      },
      {
        "level": 12,
        "move": "waterpulse"
      },
      {
        "level": 15,
        "move": "disable"
      },
      {
        "level": 18,
        "move": "zenheadbutt"
      },
      {
        "level": 21,
        "move": "screech"
      },
      {
        "level": 24,
        "move": "aquatail"
      },
      {
        "level": 27,
        "move": "soak"
      },
      {
        "level": 30,
        "move": "psychup"
      },
      {
        "level": 34,
        "move": "amnesia"
      },
      {
        "level": 39,
        "move": "wonderroom"
      }
    ]
  },
  {
    "slug": "growlithe",
    "dexNumber": 58,
    "name": "Growlithe",
    "primaryType": "fire",
    "secondaryType": null,
    "baseStats": {
      "hp": 55,
      "attack": 70,
      "defence": 45,
      "specialAttack": 70,
      "specialDefence": 50,
      "speed": 60
    },
    "catchRate": 190,
    "baseExperienceYield": 70,
    "baseScale": 0.75,
    "hitbox": {
      "width": 1.1,
      "height": 1.15,
      "fixed": false
    },
    "levelMoves": [
      {
        "level": 1,
        "move": "ember"
      },
      {
        "level": 1,
        "move": "leer"
      },
      {
        "level": 1,
        "move": "odorsleuth"
      },
      {
        "level": 4,
        "move": "howl"
      },
      {
        "level": 8,
        "move": "bite"
      },
      {
        "level": 12,
        "move": "flamewheel"
      },
      {
        "level": 16,
        "move": "helpinghand"
      },
      {
        "level": 20,
        "move": "agility"
      },
      {
        "level": 24,
        "move": "firefang"
      },
      {
        "level": 28,
        "move": "flameburst"
      },
      {
        "level": 32,
        "move": "crunch"
      },
      {
        "level": 36,
        "move": "takedown"
      },
      {
        "level": 40,
        "move": "flamethrower"
      },
      {
        "level": 44,
        "move": "roar"
      },
      {
        "level": 48,
        "move": "playrough"
      },
      {
        "level": 52,
        "move": "reversal"
      },
      {
        "level": 56,
        "move": "flareblitz"
      }
    ]
  },
  {
    "slug": "geodude",
    "dexNumber": 74,
    "name": "Geodude",
    "primaryType": "rock",
    "secondaryType": "ground",
    "baseStats": {
      "hp": 40,
      "attack": 80,
      "defence": 100,
      "specialAttack": 30,
      "specialDefence": 30,
      "speed": 20
    },
    "catchRate": 255,
    "baseExperienceYield": 60,
    "baseScale": 1,
    "hitbox": {
      "width": 0.9,
      "height": 0.5,
      "fixed": false
    },
    "levelMoves": [
      {
        "level": 1,
        "move": "tackle"
      },
      {
        "level": 1,
        "move": "defensecurl"
      },
      {
        "level": 1,
        "move": "mudsport"
      },
      {
        "level": 1,
        "move": "magnitude"
      },
      {
        "level": 6,
        "move": "rockpolish"
      },
      {
        "level": 10,
        "move": "rollout"
      },
      {
        "level": 12,
        "move": "bulldoze"
      },
      {
        "level": 16,
        "move": "rockthrow"
      },
      {
        "level": 18,
        "move": "smackdown"
      },
      {
        "level": 24,
        "move": "selfdestruct"
      },
      {
        "level": 28,
        "move": "stealthrock"
      },
      {
        "level": 30,
        "move": "rockblast"
      },
      {
        "level": 34,
        "move": "earthquake"
      },
      {
        "level": 36,
        "move": "explosion"
      },
      {
        "level": 40,
        "move": "doubleedge"
      },
      {
        "level": 42,
        "move": "stoneedge"
      }
    ]
  },
  {
    "slug": "gastly",
    "dexNumber": 92,
    "name": "Gastly",
    "primaryType": "ghost",
    "secondaryType": "poison",
    "baseStats": {
      "hp": 30,
      "attack": 35,
      "defence": 30,
      "specialAttack": 100,
      "specialDefence": 35,
      "speed": 80
    },
    "catchRate": 190,
    "baseExperienceYield": 62,
    "baseScale": 1,
    "hitbox": {
      "width": 0.75,
      "height": 1.1,
      "fixed": false
    },
    "levelMoves": [
      {
        "level": 1,
        "move": "lick"
      },
      {
        "level": 1,
        "move": "confuseray"
      },
      {
        "level": 4,
        "move": "hypnosis"
      },
      {
        "level": 8,
        "move": "meanlook"
      },
      {
        "level": 12,
        "move": "payback"
      },
      {
        "level": 16,
        "move": "spite"
      },
      {
        "level": 20,
        "move": "curse"
      },
      {
        "level": 24,
        "move": "hex"
      },
      {
        "level": 28,
        "move": "nightshade"
      },
      {
        "level": 32,
        "move": "suckerpunch"
      },
      {
        "level": 36,
        "move": "darkpulse"
      },
      {
        "level": 40,
        "move": "shadowball"
      },
      {
        "level": 44,
        "move": "destinybond"
      },
      {
        "level": 48,
        "move": "dreameater"
      }
    ]
  },
  {
    "slug": "magikarp",
    "dexNumber": 129,
    "name": "Magikarp",
    "primaryType": "water",
    "secondaryType": null,
    "baseStats": {
      "hp": 20,
      "attack": 10,
      "defence": 55,
      "specialAttack": 15,
      "specialDefence": 20,
      "speed": 80
    },
    "catchRate": 255,
    "baseExperienceYield": 40,
    "baseScale": 1,
    "hitbox": {
      "width": 0.8,
      "height": 0.8,
      "fixed": false
    },
    "levelMoves": [
      {
        "level": 1,
        "move": "splash"
      },
      {
        "level": 15,
        "move": "tackle"
      },
      {
        "level": 25,
        "move": "flail"
      }
    ]
  },
  {
    "slug": "eevee",
    "dexNumber": 133,
    "name": "Eevee",
    "primaryType": "normal",
    "secondaryType": null,
    "baseStats": {
      "hp": 55,
      "attack": 55,
      "defence": 50,
      "specialAttack": 45,
      "specialDefence": 65,
      "speed": 55
    },
    "catchRate": 45,
    "baseExperienceYield": 65,
    "baseScale": 0.5,
    "hitbox": {
      "width": 0.9,
      "height": 1,
      "fixed": false
    },
    "levelMoves": [
      {
        "level": 1,
        "move": "tailwhip"
      },
      {
        "level": 1,
        "move": "tackle"
      },
      {
        "level": 1,
        "move": "helpinghand"
      },
      {
        "level": 1,
        "move": "growl"
      },
      {
        "level": 1,
        "move": "covet"
      },
      {
        "level": 5,
        "move": "sandattack"
      },
      {
        "level": 10,
        "move": "quickattack"
      },
      {
        "level": 15,
        "move": "babydolleyes"
      },
      {
        "level": 20,
        "move": "refresh"
      },
      {
        "level": 25,
        "move": "bite"
      },
      {
        "level": 30,
        "move": "copycat"
      },
      {
        "level": 35,
        "move": "batonpass"
      },
      {
        "level": 40,
        "move": "takedown"
      },
      {
        "level": 45,
        "move": "trumpcard"
      },
      {
        "level": 50,
        "move": "doubleedge"
      },
      {
        "level": 55,
        "move": "lastresort"
      }
    ]
  },
  {
    "slug": "snorlax",
    "dexNumber": 143,
    "name": "Snorlax",
    "primaryType": "normal",
    "secondaryType": null,
    "baseStats": {
      "hp": 160,
      "attack": 110,
      "defence": 65,
      "specialAttack": 65,
      "specialDefence": 110,
      "speed": 30
    },
    "catchRate": 25,
    "baseExperienceYield": 189,
    "baseScale": 1,
    "hitbox": {
      "width": 2.3,
      "height": 3.35,
      "fixed": false
    },
    "levelMoves": [
      {
        "level": 1,
        "move": "tackle"
      },
      {
        "level": 1,
        "move": "defensecurl"
      },
      {
        "level": 1,
        "move": "lick"
      },
      {
        "level": 1,
        "move": "block"
      },
      {
        "level": 1,
        "move": "recycle"
      },
      {
        "level": 1,
        "move": "fling"
      },
      {
        "level": 1,
        "move": "lastresort"
      },
      {
        "level": 1,
        "move": "chipaway"
      },
      {
        "level": 1,
        "move": "covet"
      },
      {
        "level": 1,
        "move": "stockpile"
      },
      {
        "level": 1,
        "move": "swallow"
      },
      {
        "level": 1,
        "move": "screech"
      },
      {
        "level": 1,
        "move": "metronome"
      },
      {
        "level": 1,
        "move": "flail"
      },
      {
        "level": 1,
        "move": "odorsleuth"
      },
      {
        "level": 12,
        "move": "yawn"
      },
      {
        "level": 16,
        "move": "bite"
      },
      {
        "level": 20,
        "move": "rest"
      },
      {
        "level": 20,
        "move": "sleeptalk"
      },
      {
        "level": 20,
        "move": "snore"
      },
      {
        "level": 24,
        "move": "crunch"
      },
      {
        "level": 28,
        "move": "bodyslam"
      },
      {
        "level": 32,
        "move": "heavyslam"
      },
      {
        "level": 36,
        "move": "amnesia"
      },
      {
        "level": 40,
        "move": "highhorsepower"
      },
      {
        "level": 44,
        "move": "hammerarm"
      },
      {
        "level": 48,
        "move": "bellydrum"
      },
      {
        "level": 52,
        "move": "belch"
      },
      {
        "level": 56,
        "move": "gigaimpact"
      }
    ]
  }
];

export const SPECIES_MAP: Record<string, SpeciesDefinition> = Object.fromEntries(
  SPECIES_LIST.map((s) => [s.slug, s])
);
