// Shows "Loading..." or an error message while a page is fetching data.
export default function Status({ loading, error }) {
  if (loading) return <p className="muted">Loading…</p>;
  if (error) return <p className="alert alert-error">{error}</p>;
  return null;
}
