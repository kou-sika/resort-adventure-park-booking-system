// A round avatar made from the person's initials. The colour comes from their name,
// so the same person always gets the same colour.
const COLOURS = ["#1d5a43", "#0b7c8d", "#8a5a14", "#6b4a7a", "#a14b36", "#3f5f8a"];

export const initialsOf = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase() || "?";

const colourFor = (name = "") => {
  let sum = 0;
  for (const ch of name) sum += ch.charCodeAt(0);
  return COLOURS[sum % COLOURS.length];
};

export default function Avatar({ name, size = 36 }) {
  return (
    <span
      className="avatar"
      aria-hidden="true"
      style={{ width: size, height: size, fontSize: size * 0.4, background: colourFor(name) }}
    >
      {initialsOf(name)}
    </span>
  );
}
