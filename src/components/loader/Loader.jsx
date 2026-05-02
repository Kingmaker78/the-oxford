import React, { useState, useEffect } from "react";
import Loader from "../loader/Loader"; // 👈 tumhara custom loader

export default function Form({
  show,
  setShow,
  form,
  setForm,
  onSave,
  isLoading = false,
}) {
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  useEffect(() => {
    if (!show) {
      setErrors({});
      setTouched({});
    }
  }, [show]);

  // ---------------- VALIDATION ----------------
  const validateField = (field, value) => {
    switch (field) {
      case "name":
        return !value?.trim() ? "School name is required" : "";
      case "email":
        if (!value?.trim()) return "Email is required";
        if (!/\S+@\S+\.\S+/.test(value)) return "Email is invalid";
        return "";
      case "phone":
        if (!value?.trim()) return "Phone number is required";
        if (!/^[\d\s+()-]{8,20}$/.test(value))
          return "Invalid phone number";
        return "";
      default:
        return "";
    }
  };

  const handleFieldChange = (field, value) => {
    setForm({ ...form, [field]: value });

    if (touched[field]) {
      const error = validateField(field, value);
      setErrors({ ...errors, [field]: error });
    }
  };

  const handleBlur = (field) => {
    setTouched({ ...touched, [field]: true });
    const error = validateField(field, form[field]);
    setErrors({ ...errors, [field]: error });
  };

  // ---------------- STATUS ----------------
  const getStatus = () => "active";

  const handleSave = () => {
    const newErrors = {};
    ["name", "email", "phone"].forEach((field) => {
      const error = validateField(field, form[field]);
      if (error) newErrors[field] = error;
    });

    setErrors(newErrors);
    setTouched({ name: true, email: true, phone: true });

    if (Object.keys(newErrors).length === 0) {
      const finalData = {
        ...form,
        status: getStatus(),
        createdAt: new Date().toISOString(),
      };

      onSave(finalData);
    }
  };

  if (!show) return null;

  return (
    <>
      {/* ✅ GLOBAL LOADER */}
      {isLoading && <Loader />}

      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        onClick={(e) => e.target === e.currentTarget && setShow(false)}
      >
        {/* BACKDROP */}
        <div className="absolute inset-0 bg-black/70 backdrop-blur-md" />

        {/* MODAL */}
        <div className="relative w-full max-w-2xl bg-gray-900 rounded-2xl border border-gray-700 shadow-2xl overflow-hidden">

          {/* HEADER */}
          <div className="px-6 py-5 border-b border-gray-700 flex justify-between items-center">
            <h2 className="text-white text-xl font-bold">
              {form.id ? "Edit School" : "Add New School"}
            </h2>

            <button
              onClick={() => setShow(false)}
              className="text-gray-400 hover:text-white"
            >
              ✕
            </button>
          </div>

          {/* BODY */}
          <div className="p-6 space-y-4">

            {/* NAME */}
            <div>
              <input
                placeholder="School Name"
                value={form.name || ""}
                onChange={(e) =>
                  handleFieldChange("name", e.target.value)
                }
                onBlur={() => handleBlur("name")}
                className="w-full p-3 bg-gray-800 text-white rounded-lg"
              />
              {errors.name && (
                <p className="text-red-400 text-sm mt-1">
                  {errors.name}
                </p>
              )}
            </div>

            {/* SERIAL */}
            <input
              placeholder="Serial Number"
              value={form.serial || ""}
              onChange={(e) =>
                handleFieldChange("serial", e.target.value)
              }
              className="w-full p-3 bg-gray-800 text-white rounded-lg"
            />

            {/* ADDRESS */}
            <textarea
              placeholder="Address"
              value={form.address || ""}
              onChange={(e) =>
                handleFieldChange("address", e.target.value)
              }
              className="w-full p-3 bg-gray-800 text-white rounded-lg"
            />

            {/* PHONE */}
            <div>
              <input
                placeholder="Phone"
                value={form.phone || ""}
                onChange={(e) =>
                  handleFieldChange("phone", e.target.value)
                }
                onBlur={() => handleBlur("phone")}
                className="w-full p-3 bg-gray-800 text-white rounded-lg"
              />
              {errors.phone && (
                <p className="text-red-400 text-sm mt-1">
                  {errors.phone}
                </p>
              )}
            </div>

            {/* EMAIL */}
            <div>
              <input
                placeholder="Email"
                value={form.email || ""}
                onChange={(e) =>
                  handleFieldChange("email", e.target.value)
                }
                onBlur={() => handleBlur("email")}
                className="w-full p-3 bg-gray-800 text-white rounded-lg"
              />
              {errors.email && (
                <p className="text-red-400 text-sm mt-1">
                  {errors.email}
                </p>
              )}
            </div>

            {/* PACKAGE */}
            <div className="grid grid-cols-3 gap-2">
              {["silver", "gold", "platinum"].map((pkg) => (
                <button
                  key={pkg}
                  type="button"
                  onClick={() =>
                    setForm({ ...form, package: pkg })
                  }
                  className={`p-3 rounded-lg border ${
                    form.package === pkg
                      ? "bg-emerald-600 text-white"
                      : "bg-gray-800 text-gray-300"
                  }`}
                >
                  {pkg.toUpperCase()}
                </button>
              ))}
            </div>

            {/* STATUS */}
            <div className="text-sm text-gray-400">
              Status:{" "}
              <span className="text-green-400">
                Active (Auto)
              </span>
            </div>

          </div>

          {/* FOOTER */}
          <div className="p-4 flex gap-3 border-t border-gray-700">

            <button
              onClick={() => setShow(false)}
              className="flex-1 bg-gray-700 text-white p-3 rounded-lg"
            >
              Cancel
            </button>

            <button
              onClick={handleSave}
              disabled={isLoading}
              className="flex-1 bg-emerald-600 text-white p-3 rounded-lg disabled:opacity-50"
            >
              {form.id ? "Update School" : "Save School"}
            </button>

          </div>

        </div>
      </div>
    </>
  );
}