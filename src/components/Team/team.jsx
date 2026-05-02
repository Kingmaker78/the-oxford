import React, { useEffect, useState } from "react";
import supabase from "../../supabaseClient";
import Form from "./Components/Form";
import SearchBar from "./Components/SearchBar";
import SchoolCards from "./Components/Cards";
import Loader from "../loader/Loader";

export default function Team() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("active");

  const [selected, setSelected] = useState(null);
  const [showAdd, setShowAdd] = useState(false);

  const [loading, setLoading] = useState(false);
  const [schools, setSchools] = useState([]);

  const [form, setForm] = useState({
    id: null,
    name: "",
    serial: "",
    phone: "",
    email: "",
    address: "",
    package: "silver",
    expiry_date: "",
    payment: ""
  });

  // FETCH
  useEffect(() => {
    const load = async () => {
      setLoading(true);

      const { data, error } = await supabase
        .from("schools")
        .select("*")
        .order("id", { ascending: false });

      if (!error) setSchools(data || []);

      setLoading(false);
    };

    load();
  }, []);

  // SAVE
  const saveSchool = async (data) => {
    setLoading(true);

    const expiry =
      data.expiry_date ||
      new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split("T")[0];

    if (data.id) {
      const { data: updated } = await supabase
        .from("schools")
        .update({
          ...data,
          expiry_date: expiry
        })
        .eq("id", data.id)
        .select();

      setSchools((p) =>
        p.map((s) => (s.id === data.id ? updated[0] : s))
      );
    } else {
      const { data: inserted } = await supabase
        .from("schools")
        .insert([
          {
            ...data,
            expiry_date: expiry,
            created_at: new Date()
          }
        ])
        .select();

      setSchools((p) => [inserted[0], ...p]);
    }

    setShowAdd(false);
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white">

      {/* LOADER OVERLAY */}
      {loading && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <Loader />
        </div>
      )}

      {/* HEADER */}
      <div className="p-6 text-2xl font-bold">
        School System
      </div>

      {/* SEARCH */}
      <div className="px-6 flex gap-3">
        <SearchBar
          search={search}
          setSearch={setSearch}
          filter={filter}
          setFilter={setFilter}
        />

        <button
          onClick={() => setShowAdd(true)}
          className="bg-green-600 px-4 rounded"
        >
          + Add
        </button>
      </div>

      {/* CARDS */}
      <div className="p-6">
        <SchoolCards
          schools={schools}
          search={search}
          filter={filter}
          setSelected={setSelected}
        />
      </div>

      {/* FORM */}
      <Form
        show={showAdd}
        setShow={setShowAdd}
        form={form}
        setForm={setForm}
        onSave={saveSchool}
      />
    </div>
  );
}