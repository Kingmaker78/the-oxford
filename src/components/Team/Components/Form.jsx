import React, { useState } from "react";
import { Spin, message } from "antd";
import  supabase  from "../../../supabaseClient";

export default function CreateSchoolForm({ show, setShow }) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    // 🏫 School
    name: "",
    subdomain: "",
    phone: "",
    email: "",
    address: "",
    about: "",
    logo_url: "",
    primary_color: "#1677ff",
    secondary_color: "#000000",

    // 👨‍💼 Admin
    admin_name: "",
    admin_email: "",
    password: "",

    // 💰 Subscription
    package: "silver",
    expiry_date: "",
  });

  const next = () => setStep(step + 1);
  const back = () => setStep(step - 1);

  const closeModal = () => {
    setShow(false);
    setStep(1);
  };

  // ================= SUBMIT =================
  const onSubmit = async () => {
    try {
      setLoading(true);

      // check subdomain
      const { data: existing } = await supabase
        .from("schools")
        .select("id")
        .eq("subdomain", form.subdomain);

      if (existing.length > 0) {
        message.error("Subdomain already exists!");
        setLoading(false);
        return;
      }

      // create school
      const { data: school, error: schoolError } = await supabase
        .from("schools")
        .insert([
          {
            name: form.name,
            subdomain: form.subdomain,
            phone: form.phone,
            email: form.email,
            address: form.address,
            about: form.about,
            logo_url: form.logo_url,
            primary_color: form.primary_color,
            secondary_color: form.secondary_color,
          },
        ])
        .select()
        .single();

      if (schoolError) throw schoolError;

      // admin auth
      const { error: authError } = await supabase.auth.signUp({
        email: form.admin_email,
        password: form.password,
      });

      if (authError) throw authError;

      // users table
      const { error: userError } = await supabase.from("users").insert([
        {
          email: form.admin_email,
          role: "school_admin",
          school_id: school.id,
          name: form.admin_name,
        },
      ]);

      if (userError) throw userError;

      // subscription
      const { error: subError } = await supabase
        .from("subscriptions")
        .insert([
          {
            school_id: school.id,
            package: form.package,
            expiry_date: form.expiry_date,
            status: "active",
          },
        ]);

      if (subError) throw subError;

      message.success("School Created Successfully 🎉");
      closeModal();

    } catch (error) {
      message.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (!show) return null;

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">

      <div className="bg-gray-900 p-6 rounded w-[480px] text-white relative">

        {/* ❌ CLOSE BUTTON */}
        <button
          onClick={closeModal}
          className="absolute top-2 right-3 text-white text-xl"
        >
          ✖
        </button>

        {/* LOADER */}
        {loading && (
          <div className="flex justify-center mb-3">
            <Spin tip="Creating School..." />
          </div>
        )}

        {/* TITLE */}
        <h2 className="text-xl font-bold text-center mb-4">
          {step === 1 && "School Info"}
          {step === 2 && "Admin Info"}
          {step === 3 && "Branding & Subscription"}
          {step === 4 && "Review"}
        </h2>

        {/* ================= STEP 1 ================= */}
        {step === 1 && (
          <>
            <input className="input" placeholder="School Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />

            <input className="input" placeholder="Subdomain"
              value={form.subdomain}
              onChange={(e) => setForm({ ...form, subdomain: e.target.value })}
            />

            <input className="input" placeholder="Phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />

            <input className="input" placeholder="Email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />

            <input className="input" placeholder="Address"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </>
        )}

        {/* ================= STEP 2 ================= */}
        {step === 2 && (
          <>
            <input className="input" placeholder="Admin Name"
              value={form.admin_name}
              onChange={(e) => setForm({ ...form, admin_name: e.target.value })}
            />

            <input className="input" placeholder="Admin Email"
              value={form.admin_email}
              onChange={(e) => setForm({ ...form, admin_email: e.target.value })}
            />

            <input className="input" type="password" placeholder="Password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </>
        )}

        {/* ================= STEP 3 ================= */}
        {step === 3 && (
          <>
            <textarea
              className="input"
              placeholder="About School"
              value={form.about}
              onChange={(e) => setForm({ ...form, about: e.target.value })}
            />

            <input className="input" placeholder="Logo URL"
              value={form.logo_url}
              onChange={(e) => setForm({ ...form, logo_url: e.target.value })}
            />

            <input className="input" type="color"
              value={form.primary_color}
              onChange={(e) => setForm({ ...form, primary_color: e.target.value })}
            />

            <input className="input" type="color"
              value={form.secondary_color}
              onChange={(e) => setForm({ ...form, secondary_color: e.target.value })}
            />

            <select className="input"
              value={form.package}
              onChange={(e) => setForm({ ...form, package: e.target.value })}
            >
              <option>silver</option>
              <option>gold</option>
              <option>platinum</option>
            </select>

            <input className="input" type="date"
              value={form.expiry_date}
              onChange={(e) => setForm({ ...form, expiry_date: e.target.value })}
            />
          </>
        )}

        {/* ================= STEP 4 ================= */}
        {step === 4 && (
          <div className="text-sm space-y-1">
            <p><b>School:</b> {form.name}</p>
            <p><b>Subdomain:</b> {form.subdomain}</p>
            <p><b>Admin:</b> {form.admin_name}</p>
            <p><b>Package:</b> {form.package}</p>
          </div>
        )}

        {/* BUTTONS */}
        <div className="flex gap-2 mt-4">
          {step > 1 && (
            <button onClick={back} className="bg-gray-600 w-full p-2 rounded">
              Back
            </button>
          )}

          {step < 4 && (
            <button onClick={next} className="bg-blue-600 w-full p-2 rounded">
              Next
            </button>
          )}

          {step === 4 && (
            <button onClick={onSubmit} className="bg-green-600 w-full p-2 rounded">
              Create
            </button>
          )}
        </div>
      </div>

      {/* STYLE */}
      <style>{`
        .input {
          width: 100%;
          padding: 10px;
          margin-bottom: 10px;
          background: #1f2937;
          border-radius: 6px;
          outline: none;
        }
      `}</style>
    </div>
  );
}