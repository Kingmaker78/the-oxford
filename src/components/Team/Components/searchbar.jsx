import React from "react";

export default function SearchBar({
  search,
  setSearch,
  filter,
  setFilter
}) {
  return (
    <div className="flex gap-3 w-full">

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search schools..."
        className="flex-1 p-2 bg-gray-800 rounded"
      />

      <select
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        className="bg-gray-800 p-2 rounded"
      >
        <option value="all">All</option>
        <option value="active">Active</option>
        <option value="expiring">Expiring</option>
        <option value="expired">Expired</option>
      </select>

    </div>
  );
}