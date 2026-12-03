export default function UserBadge({ user, onLogout }) {
  const initials = user.name.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  return (
    <div className="badge">
      <div className="avatar" aria-hidden="true">{initials}</div>
      <span>{user.name}</span>
      <button className="btn small" onClick={onLogout}>Logout</button>
    </div>
  );
}
