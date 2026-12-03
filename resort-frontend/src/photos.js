// Where every picture on the site comes from.
//
// To use your own photo for an item, save a .jpg named after the item in the matching folder:
//   public/images/activities/gorge-zipline.jpg
//   public/images/rooms/lake-view-deluxe.jpg
// The file name is the item's name in lowercase with dashes ("Day Pool Pass - Adult" -> day-pool-pass-adult.jpg).
// If that file does not exist, the site falls back to the online photo listed below.

const pexels = (id, width = 900) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${width}`;
const unsplash = (id, width = 900) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&q=70&w=${width}`;
const local = (file) => `/images/${file}`;

const FOLDER = {
  ROOM: "rooms",
  ACTIVITY: "activities",
  POOL_PASS: "pools",
  ADVENTURE_TICKET: "adventure",
  HALL: "halls",
  FOOD: "dining",
};

const slug = (text) =>
  String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

// ---- pictures that ship with the project (public/images) ----
export const lakeRoom = local("room-lake-view.jpg");
export const treehouse = local("room-treehouse.jpg");
export const poolAerial = local("pool-aerial.jpg");
export const forestCottage = local("forest-cottage.jpg");
export const diningRoom = local("foodres.jpg");

const ballroom = local("ballroom.jpg");
const boardroom = local("boardroom.jpg");
const pavilion = local("pavilion.jpg");
const lawn = local("lawn.jpg");
const HALLS = [ballroom, boardroom, pavilion, lawn];

// ---- online photos, used until you add your own ----
const ROOM_WOODEN_HOUSE = unsplash("1614506660579-c6c478e2f349");
const ROOM_MOUNTAIN = unsplash("1689729739836-7fcc2c84d788");
const ROOM_SEA_VIEW = unsplash("1602236753446-cfd84b632e22");
const ROOM_SPARE = [
  unsplash("1689729738817-fb1f4256769d"),
  unsplash("1611892440504-42a792e24d32"),
  unsplash("1582719478250-c89cae4dc85b"),
  unsplash("1689729771136-46e2ee831b83"),
];

const byName = {
  "Gorge Zipline": pexels(8771397),
  "River Rafting": unsplash("1641584495089-5914d85d9bcc"),
  "ATV Trail Ride": pexels(910623),
  "Lake Kayaking": unsplash("1629248457649-b082812aea6c"),
  "Rock Climbing and Rappelling": pexels(8728445),
  "Guided Nature Trek": pexels(7263334),
  "Day Pool Pass - Adult": unsplash("1549294413-26f195200c16"),
  "Day Pool Pass - Child": unsplash("1602002418082-a4443e081dd1"),
  "Wave Pool and Slides": unsplash("1566073771259-6a8506099945"),
  "Family Cabana Pass": unsplash("1520250497591-112f2f40a3f4"),
  "Adventure Park Entry": pexels(12586012),
  "All-Access Combo": pexels(9223072),
  "Kids Adventure Zone": pexels(434400),
  "Night Glow Trail": pexels(7263334),
};

const byType = {
  ACTIVITY: pexels(8771397),
  POOL_PASS: poolAerial,
  ADVENTURE_TICKET: pexels(12586012),
  ROOM: lakeRoom,
  FOOD: diningRoom,
  HALL: ballroom,
};

// Rooms and halls are matched on the words in their name, so a new room still gets a sensible picture.
function roomPhoto(item) {
  const text = `${item.name || ""} ${item.description || ""} ${item.amenities || ""}`.toLowerCase();
  if (/cottage/.test(text)) return forestCottage;
  if (/tree|forest|jungle/.test(text)) return treehouse;
  if (/lake|water|river|backwater/.test(text)) return lakeRoom;
  if (/mountain|hill/.test(text)) return ROOM_MOUNTAIN;
  if (/villa|wood|hut|pool/.test(text)) return ROOM_WOODEN_HOUSE;
  if (/sea|beach|ocean/.test(text)) return ROOM_SEA_VIEW;
  return ROOM_SPARE[(item.id || 0) % ROOM_SPARE.length];
}

function hallPhoto(item) {
  const name = (item.name || "").toLowerCase();
  if (name.includes("ballroom")) return ballroom;
  if (name.includes("board") || name.includes("conference")) return boardroom;
  if (name.includes("pavilion")) return pavilion;
  if (name.includes("lawn") || name.includes("garden")) return lawn;
  return HALLS[(item.id || 0) % HALLS.length];
}

// Returns a list of pictures to try, best first. <Photo> walks down the list if one is missing.
export function photoSources(type, item = {}) {
  const own = item.name ? `/images/${FOLDER[type]}/${slug(item.name)}.jpg` : null;
  let known;
  if (type === "ROOM") known = roomPhoto(item);
  else if (type === "HALL") known = hallPhoto(item);
  else known = byName[item.name];
  return [own, known, byType[type]].filter(Boolean);
}
