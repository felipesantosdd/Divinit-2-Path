import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

const QUESTS_URL = "https://divinityoriginalsin2.wiki.fextralife.com/Quests";
const OUT_FILE = resolve("src/data/imported-quests.json");

const urlOverrides = {
  "hide-and-seek": "https://divinityoriginalsin2.wiki.fextralife.com/Hide+%26+Seek",
  "shroud-of-the-voidwoken": "https://divinityoriginalsin2.wiki.fextralife.com/Harbinger+of+Doom",
  "a-lizard-nightmare": "https://divinityoriginalsin2.wiki.fextralife.com/The+Consulate",
  "the-righteous": "https://divinityoriginalsin2.wiki.fextralife.com/Hammerfall",
  "wisdom-of-the-keeper": "https://divinityoriginalsin2.wiki.fextralife.com/Hammerfall",
  "deathfog-rising": "https://divinityoriginalsin2.wiki.fextralife.com/The+Secrets+of+the+Dwarves",
  "a-scholar-from-times-past": "https://divinityoriginalsin2.wiki.fextralife.com/Fane",
  "make-a-brave-face-of-it": "https://divinityoriginalsin2.wiki.fextralife.com/Kniles+the+Flenser",
  "searching-the-shadows": "https://divinityoriginalsin2.wiki.fextralife.com/Shadow+Prince",
  "strike-at-the-heart": "https://divinityoriginalsin2.wiki.fextralife.com/Sebille",
  "the-fog-of-war": "https://divinityoriginalsin2.wiki.fextralife.com/Hannag",
  "the-thing-inside": "https://divinityoriginalsin2.wiki.fextralife.com/The+Thing+Inside+of+Me",
  "the-hunters-hunted": "https://divinityoriginalsin2.wiki.fextralife.com/Ifan",
  "the-beast-o-the-sea": "https://divinityoriginalsin2.wiki.fextralife.com/Beast",
};

const questIds = [
  ["troubled-waters", "Troubled Waters"],
  ["call-to-arms", "Call to Arms"],
  ["hot-under-the-collar", "Hot Under The Collar"],
  ["most-dangerous-when-cornered", "Most Dangerous When Cornered"],
  ["escape-from-fort-joy", "Escape from Fort Joy"],
  ["the-voices", "The Voices"],
  ["escape-from-reapers-eye", "Escape from Reaper's Eye"],
  ["lady-o-war", "Lady o' War"],
  ["to-the-hall-of-echoes", "To the Hall of Echoes"],
  ["powerful-awakening", "Powerful Awakening"],
  ["the-nameless-isle", "The Nameless Isle"],
  ["a-king-reborn", "A King Reborn"],
  ["hammerfall", "Hammerfall"],
  ["the-last-stand-of-the-magisters", "The Last Stand of the Magisters"],
  ["the-vault-of-linder-kemm", "The Vault of Linder Kemm"],
  ["end-times", "End Times"],
  ["death-belowdecks", "Death Belowdecks"],
  ["a-fate-worse-than-death", "A Fate Worse Than Death"],
  ["artefacts-of-the-tyrant", "Artifacts of the Tyrant"],
  ["finding-emmie", "Finding Emmie"],
  ["healing-touch", "Healing Touch"],
  ["nothing-but-childs-play", "Nothing But Child's Play"],
  ["the-arena-of-fort-joy", "The Arena of Fort Joy"],
  ["the-armoury", "The Armoury"],
  ["the-burning-pigs", "The Burning Pigs"],
  ["the-cursed-ring", "The Cursed Ring"],
  ["the-eternal-worshipper", "The Eternal Worshipper"],
  ["the-gargoyles-maze", "The Gargoyle's Maze"],
  ["the-imprisoned-elf", "The Imprisoned Elf"],
  ["the-murderous-gheist", "The Murderous Gheist"],
  ["the-purged-dragon", "The Purged Dragon"],
  ["the-shakedown", "The Shakedown"],
  ["the-shriekers", "The Shriekers"],
  ["the-teleporter", "The Teleporter"],
  ["saheilas-people", "The Tribe of Saheila"],
  ["withermoores-soul-jar", "Withermoore's Soul Jar"],
  ["a-danger-to-herself-and-others", "A Danger to Herself and Others"],
  ["a-generous-offer", "A Generous Offer"],
  ["aggressive-takeover", "Aggressive Takeover"],
  ["a-hunter-of-wicked-things", "A Hunter of Wicked Things"],
  ["all-in-the-family", "All in the Family"],
  ["almiras-request", "Almira's Request"],
  ["a-man-and-his-dog", "A Man and His Dog"],
  ["an-existential-crisis", "An Existential Crisis"],
  ["an-eye-for-an-eye", "An Eye for an Eye"],
  ["a-taste-of-freedom", "A Taste of Freedom"],
  ["a-trial-for-all-seasons", "A Trial for All Seasons"],
  ["a-web-of-desire", "A Web of Desire"],
  ["bitter-tonic", "Bitter Tonic"],
  ["burying-the-past", "Burying the Past"],
  ["business-rivals", "Business Rivals"],
  ["counting-your-chickens", "Counting Your Chickens"],
  ["dark-dealings-in-the-blackpits", "Dark Dealings in the Blackpits"],
  ["drowning-her-sorrows", "Drowning Her Sorrows"],
  ["eithne-the-trader", "Eithne the Trader"],
  ["finders-fee", "Finder's Fee"],
  ["heroes-rest", "Heroes' Rest"],
  ["hide-and-seek", "Hide and Seek"],
  ["lost-and-found", "Lost and Found"],
  ["no-laughing-matter", "No Laughing Matter"],
  ["no-way-out", "No Way Out"],
  ["old-flames", "Old Flames"],
  ["on-the-ropes", "On the Ropes"],
  ["opposites-attract", "Opposites Attract"],
  ["popularity-contest", "Popularity Contest"],
  ["press-ganged", "Press-ganged"],
  ["red-ink-in-the-ledger", "Red Ink in the Ledger"],
  ["saheilas-people-act-4", "Saheila's People"],
  ["shadow-over-driftwood", "Shadow over Driftwood"],
  ["shroud-of-the-voidwoken", "Shroud of the Voidwoken"],
  ["speaking-in-forked-tongues", "Speaking in Forked Tongues"],
  ["strange-cargo", "Strange Cargo"],
  ["stranger-in-a-strange-land", "Stranger in a Strange Land"],
  ["the-advocate", "The Advocate"],
  ["the-barks-bite", "The Bark's Bite"],
  ["the-burning-prophet", "The Burning Prophet"],
  ["the-driftwood-arena", "The Driftwood Arena"],
  ["the-elven-seer", "The Elven Seer"],
  ["the-forgotten-and-the-damned", "The Forgotten and the Damned"],
  ["the-law-of-the-order", "The Law of the Order"],
  ["the-merchant", "The Merchant"],
  ["the-midnight-oil", "The Midnight Oil"],
  ["the-missing-magisters", "The Missing Magisters"],
  ["the-reluctant-servants", "The Reluctant Servants"],
  ["the-secrets-of-bloodmoon-island", "The Secrets of Bloodmoon Island"],
  ["the-snoozing-adventurer", "The Snoozing Adventurer"],
  ["the-ugly-little-bird", "The Ugly Little Bird"],
  ["they-shall-not-pass", "They Shall Not Pass"],
  ["the-wrecked-caravan", "The Wrecked Caravan"],
  ["treated-like-cattle", "Treated Like Cattle"],
  ["unlikely-lovers", "Unlikely Lovers"],
  ["window-of-opportunity", "Window of Opportunity"],
  ["wishful-thinking", "Wishful Thinking"],
  ["a-familiar-face", "A Familiar Face"],
  ["an-unlikely-patron", "An Unlikely Patron"],
  ["invaders", "Invaders"],
  ["proving-ground", "Proving Ground"],
  ["running-like-clockwork", "Running Like Clockwork"],
  ["seeking-revenge", "Seeking Revenge"],
  ["the-academy", "The Academy"],
  ["the-arena-of-the-one", "The Arena of the One"],
  ["the-drowned-temple", "The Drowned Temple"],
  ["the-key-to-freedom", "The Key to Freedom"],
  ["the-mother-tree", "The Mother Tree"],
  ["the-sallow-man", "The Sallow Man"],
  ["the-watchers-mercy", "The Watcher's Mercy"],
  ["unscholarly-pursuits", "Unscholarly Pursuits"],
  ["up-in-the-clouds", "Up in the Clouds"],
  ["a-lizard-nightmare", "A Lizard Nightmare"],
  ["a-most-urgent-matter", "A Most Urgent Matter"],
  ["doctors-orders", "Doctor's Orders"],
  ["finding-lord-arhu", "Finding Lord Arhu"],
  ["mercy-is-power", "Mercy is Power"],
  ["old-means-gold", "Old Means Gold"],
  ["past-mistakes", "Past Mistakes"],
  ["schools-out", "School's Out"],
  ["silence-broken", "Silence Broken"],
  ["the-missing-prisoners", "The Missing Prisoners"],
  ["the-righteous", "The Righteous"],
  ["what-a-fuss-to-have-wrought", "What a Fuss to Have Wrought"],
  ["wisdom-of-the-keeper", "Wisdom of the Keeper"],
  ["deathfog-rising", "Deathfog Rising"],
  ["blood-dowry", "Blood Dowry"],
  ["a-wolf-alone", "A Wolf Alone"],
  ["a-fate-worse-than-death-character", "A Fate Worse Than Death"],
  ["a-scholar-from-times-past", "A Scholar from Times Past"],
  ["crippling-a-demon", "Crippling a Demon"],
  ["hunt-for-the-master", "Hunt for the Master"],
  ["make-a-brave-face-of-it", "Make a Brave Face of It"],
  ["prime", "Prime"],
  ["redemption", "Redemption"],
  ["running-with-the-pack", "Running with the Pack"],
  ["searching-the-shadows", "Searching the Shadows"],
  ["strike-at-the-heart", "Strike at the Heart"],
  ["the-fog-of-war", "The Fog of War"],
  ["the-thing-inside", "The Thing Inside"],
  ["the-hunters-hunted", "The Hunters Hunted"],
  ["the-beast-o-the-sea", "The Beast o' the Sea"],
];

const entityMap = {
  nbsp: " ",
  amp: "&",
  quot: '"',
  apos: "'",
  lt: "<",
  gt: ">",
};

function decodeEntities(value) {
  return value
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([a-f0-9]+);/gi, (_, code) => String.fromCharCode(Number.parseInt(code, 16)))
    .replace(/&([a-z]+);/gi, (_, name) => entityMap[name] ?? " ");
}

function stripTags(value) {
  return decodeEntities(
    value
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<br\s*\/?>/gi, " ")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/\s+/g, " ")
    .trim();
}

function slugToUrl(title) {
  return `https://divinityoriginalsin2.wiki.fextralife.com/${encodeURIComponent(title).replace(/%20/g, "+")}`;
}

function getMeta(html, label) {
  const pattern = new RegExp(`<td>\\s*${label}\\s*<\\/td>\\s*<td>([\\s\\S]*?)<\\/td>`, "i");
  return stripTags(html.match(pattern)?.[1] ?? "");
}

function getSummary(html, title) {
  const afterInfo = html.split("</table>").slice(1).join("</table>");
  const paragraphs = [...afterInfo.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)]
    .map((match) => stripTags(match[1]))
    .filter(Boolean)
    .filter((text) => !/^join the page discussion/i.test(text))
    .filter((text) => !/^input your comments/i.test(text));

  return (
    paragraphs.find((text) => text.toLowerCase().includes(title.toLowerCase()) && text.length > 40) ??
    paragraphs.find((text) => text.length > 40) ??
    `${title} e uma missao de Divinity: Original Sin 2.`
  );
}

function getSection(html, headingNeedle) {
  const h3Matches = [...html.matchAll(/<h3[^>]*class="[^"]*bonfire[^"]*"[^>]*>[\s\S]*?<\/h3>/gi)];
  const targetIndex = h3Matches.findIndex((match) => stripTags(match[0]).toLowerCase().includes(headingNeedle));

  if (targetIndex < 0) {
    return "";
  }

  const start = h3Matches[targetIndex].index + h3Matches[targetIndex][0].length;
  const end = h3Matches[targetIndex + 1]?.index ?? html.indexOf("Join the page discussion", start);
  return html.slice(start, end > start ? end : undefined);
}

function getListItems(section) {
  return [...section.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)]
    .map((match) => stripTags(match[1]))
    .filter(Boolean)
    .filter((text) => !/^notes and tips/i.test(text));
}

function getParagraphItems(section) {
  const paragraphs = [...section.matchAll(/<(p|li)[^>]*>([\s\S]*?)<\/\1>/gi)]
    .map((match) => stripTags(match[2]))
    .filter(Boolean)
    .filter((text) => !/^notes and tips/i.test(text));

  return paragraphs.length > 0 ? paragraphs : [stripTags(section)].filter(Boolean);
}

function parsePage(id, title, html, url) {
  const importantNpcs = getListItems(getSection(html, "important npcs"));
  const objectives = getListItems(getSection(html, "objectives"));
  const walkthrough = getParagraphItems(getSection(html, "walkthrough"));
  const tips = getListItems(getSection(html, "tips"));
  const suggestedLevel = Number.parseInt(getMeta(html, "Suggested Level"), 10);

  return {
    id,
    sourceTitle: title,
    sourceUrl: url,
    location: getMeta(html, "Location"),
    suggestedLevel: Number.isFinite(suggestedLevel) ? suggestedLevel : null,
    act: getMeta(html, "Act"),
    nextQuest: getMeta(html, "Next Quest").replace(/^--$/, "") || null,
    previousQuest: getMeta(html, "Previous Quest").replace(/^--$/, "") || null,
    summary: getSummary(html, title),
    objectives: objectives.length > 0 ? objectives : [`Avancar a missao ${title}.`],
    npcs: importantNpcs,
    steps: walkthrough.length > 0 ? walkthrough : [`Consultar a pagina de origem para detalhar ${title}.`],
    tips,
  };
}

async function fetchText(url) {
  const response = await fetch(url, {
    headers: {
      "user-agent": "Mozilla/5.0 DivinityPathImporter/1.0",
    },
  });

  if (!response.ok) {
    throw new Error(`${response.status} ${response.statusText}`);
  }

  return response.text();
}

async function main() {
  await fetchText(QUESTS_URL);

  const imported = {};
  const failed = [];

  for (const [id, title] of questIds) {
    const url = urlOverrides[id] ?? slugToUrl(title);
    try {
      const html = await fetchText(url);
      imported[id] = parsePage(id, title, html, url);
      console.log(`OK ${id}`);
    } catch (error) {
      failed.push({ id, title, url, error: error.message });
      console.log(`FAIL ${id}: ${error.message}`);
    }
  }

  const payload = {
    generatedAt: new Date().toISOString(),
    source: QUESTS_URL,
    quests: imported,
    failed,
  };

  if (!existsSync(dirname(OUT_FILE))) {
    mkdirSync(dirname(OUT_FILE), { recursive: true });
  }

  writeFileSync(OUT_FILE, `${JSON.stringify(payload, null, 2)}\n`);

  if (failed.length > 0) {
    console.log(`Failed: ${failed.length}`);
    process.exitCode = 1;
  }
}

main();
