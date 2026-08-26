/* ============================================================
   D&D KIDS – DAS VERLORENE DRACHENEI
   Datenmodell: Archetypen, Fähigkeiten, Monster, Items
   ============================================================ */

const STAT_LABEL = { str: 'Stärke', spd: 'Geschwindigkeit', wit: 'Verstand' };

// Jeder Archetyp: Großartig(5) / Gut(3) / Okay(1) verteilt auf die drei Werte.
// Herzen nach Stärke-Wert: okay(1)->2, gut(3)->3, großartig(5)->4 (siehe Regelbuch S.4)
function heartsForStr(str){ if(str>=5) return 4; if(str>=3) return 3; return 2; }

const ARCHETYPES = {
  brave: {
    id:'brave', className:'Der Abenteurer', flavor:'Flink, mutig, stürmt kopfüber ins Abenteuer.',
    token:'assets/tokens/token_brave.png',
    stats:{str:5, spd:3, wit:1},
    abilities:{
      haupt:{ name:'Ansturm', stat:'str', hits:1, targeting:'single',
        desc:'Du rennst direkt auf einen Gegner zu und greifst an.' },
      spezial:{ name:'Wilder Angriff', stat:'str', hits:3, targeting:'single', maxUses:3,
        desc:'Du greifst einen Gegner mit vielen schnellen Schlägen an.' },
      ultimate:{ name:'Berserker-Wut', stat:'str', hits:2, targeting:'all', maxUses:1,
        desc:'Du lässt jede Vorsicht fallen und triffst alle Gegner in Reichweite.' }
    }
  },
  strength:{
    id:'strength', className:'Der Recke', flavor:'Der Starke mit dem großen Schwert.',
    token:'assets/tokens/token_strength.png',
    stats:{str:5, wit:3, spd:1},
    abilities:{
      haupt:{ name:'Großer Schlag', stat:'str', hits:1, targeting:'single',
        desc:'Du greifst einen Gegner mit deiner Waffe an.' },
      spezial:{ name:'Schwungschlag', stat:'str', hits:2, splashHits:1, targeting:'mainPlusSplash', maxUses:3,
        desc:'Du triffst einen Gegner so hart, dass auch andere in seiner Nähe etwas abbekommen.' },
      ultimate:{ name:'Titanenschlag', stat:'str', hits:2, targeting:'all', maxUses:1,
        desc:'Du schlägst so gewaltig zu, dass der Boden erzittert und alle Gegner taumeln.' }
    }
  },
  speed:{
    id:'speed', className:'Der Schütze', flavor:'Trifft mit dem Bogen fast alles.',
    token:'assets/tokens/token_speed.png',
    stats:{spd:5, str:3, wit:1},
    abilities:{
      haupt:{ name:'Pfeilschuss', stat:'spd', hits:1, targeting:'single',
        desc:'Du zielst genau und schießt einen Pfeil ab.' },
      spezial:{ name:'Pfeilhagel', stat:'spd', hits:1, targeting:'multi3', maxUses:3,
        desc:'Du verschießt mehrere Pfeile auf einmal und triffst bis zu drei Gegner.' },
      ultimate:{ name:'Pfeilsalve', stat:'spd', hits:1, targeting:'all', maxUses:1,
        desc:'Ein Pfeilregen geht auf alle Gegner nieder.' }
    }
  },
  agility:{
    id:'agility', className:'Die Schwerttänzerin', flavor:'Blitzschnelle Klingenkämpferin.',
    token:'assets/tokens/token_agility.png',
    stats:{spd:5, wit:3, str:1},
    abilities:{
      haupt:{ name:'Schneller Stich', stat:'spd', hits:1, targeting:'single',
        desc:'Du rennst heran und stichst blitzschnell zu.' },
      spezial:{ name:'Wirbelwind', stat:'spd', hits:1, targeting:'multi3', maxUses:3,
        desc:'Du drehst dich wie ein Wirbelwind und triffst bis zu drei Gegner.' },
      ultimate:{ name:'Schattenschritt', stat:'spd', hits:1, targeting:'all', maxUses:1,
        desc:'Du huschst wie ein Schatten von Gegner zu Gegner und triffst sie alle.' }
    }
  },
  brain:{
    id:'brain', className:'Der Zauberlehrling', flavor:'Wirbelt mit Feuer um sich.',
    token:'assets/tokens/token_brain.png',
    stats:{wit:5, spd:3, str:1},
    abilities:{
      haupt:{ name:'Funkenschlag', stat:'wit', hits:1, targeting:'single',
        desc:'Ein kleiner Feuerfunken schießt aus deiner Hand.' },
      spezial:{ name:'Feuerstrahlen', stat:'wit', hits:1, targeting:'multi3', maxUses:3,
        desc:'Du sendest Feuerstrahlen aus und triffst bis zu drei Gegner.' },
      ultimate:{ name:'Feuerball', stat:'wit', hits:2, targeting:'all', maxUses:1,
        desc:'Du wirfst eine große Feuerkugel auf alle Gegner.' }
    }
  },
  smart:{
    id:'smart', className:'Die Hexenschülerin', flavor:'Meisterin des Eises, ruhig und klug.',
    token:'assets/tokens/token_smart.png',
    stats:{wit:5, str:3, spd:1},
    abilities:{
      haupt:{ name:'Eissplitter', stat:'wit', hits:1, targeting:'single',
        desc:'Ein scharfer Eissplitter schießt auf dein Ziel zu.' },
      spezial:{ name:'Eisstoß', stat:'wit', hits:1, targeting:'multi3', maxUses:3,
        desc:'Du triffst bis zu drei Gegner mit Eis.' },
      ultimate:{ name:'Eissturm', stat:'wit', hits:2, targeting:'all', maxUses:1,
        desc:'Du erschaffst einen großen Eissturm, der alle Gegner trifft.' }
    }
  }
};

// ---- Monster ----
const MONSTERS = {
  spider:{
    id:'spider', name:'Riesenspinne', token:'assets/tokens/token_spiders.png',
    maxHits:3, ruestung:8, stats:{str:2, spd:3, wit:1},
    abilities:{
      haupt:{ name:'Beinangriff', stat:'str', hits:1, targeting:'single',
        desc:'Die Spinne greift mit ihren Beinen an.' },
      ultimate:{ name:'Fadenschuss', stat:'spd', hits:1, targeting:'single', maxUses:1,
        desc:'Die Spinne visiert ein Ziel an und schießt einen klebrigen Faden.' }
    },
    fleeType:'individual' // jede Spinne flieht einzeln bei 0 Treffern übrig
  }
};

// ---- Items ----
const ITEMS = {
  regenstab:{
    id:'regenstab', name:'Regenstab', img:'assets/items/item_regenstab.jpg',
    dailyUses:1, scope:'party',
    desc:'Über einem Ziel erscheint eine dunkle Wolke – der Boden wird nass und rutschig.'
  },
  heiltrank:{
    id:'heiltrank', name:'Heiltrank', heal:2,
    desc:'Stellt 2 Herzen wieder her.'
  }
};

const DIFFICULTY = { leicht:5, mittel:10, schwer:15, legendaer:20 };
