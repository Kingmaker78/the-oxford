export default function SchoolCards({
  schools,
  search,
  filter,
  setSelected,
}) {
  const today = new Date();

  const filtered = schools.filter((s) => {
    const match = s.name
      ?.toLowerCase()
      .includes(search.toLowerCase());

    if (!match) return false;

    const expiry = s.expiry_date
      ? new Date(s.expiry_date)
      : null;

    // ⚡ SAFE fallback
    if (!expiry) return filter === "active";

    const diff =
      (expiry - today) / (1000 * 60 * 60 * 24);

    if (filter === "active") return diff > 7;
    if (filter === "expiring") return diff <= 7 && diff >= 0;
    if (filter === "expired") return diff < 0;

    return true;
  });

  if (filtered.length === 0) {
    return (
      <div className="text-gray-400 text-center">
        No schools found
      </div>
    );
  }

  return (
    <div className="grid md:grid-cols-3 gap-4">
      {filtered.map((s) => (
        <div
          key={s.id}
          onClick={() => setSelected(s)}
          className="p-4 bg-gray-800 rounded cursor-pointer"
        >
          <h2 className="font-bold">{s.name}</h2>

          <p className="text-sm text-gray-400">
            {s.serial}
          </p>

          {s.address && (
            <p className="text-xs text-gray-500 mt-1">
              📍 {s.address}
            </p>
          )}

          <p className="text-xs mt-2 text-gray-400">
            Expiry: {s.expiry_date}
          </p>
        </div>
      ))}
    </div>
  );
}