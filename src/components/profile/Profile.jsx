// src/components/profile/Profile.jsx
import React, { useEffect, useState } from "react";
import { useAuth } from "../../auth/AuthProvider";
import { useNavigate } from "react-router-dom";
import "./Profile.css";
import { getFirestore, doc, updateDoc } from "firebase/firestore";


const STORAGE_KEY_PREFIX = "profile_v1_";

function loadSavedProfile(email) {
  if (!email) return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PREFIX + email);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveProfile(email, data) {
  if (!email) return;
  localStorage.setItem(STORAGE_KEY_PREFIX + email, JSON.stringify(data));
}

export default function Profile() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const email = user?.email || "guest@example.com";
  const db = getFirestore();


  // form state (prefill from saved storage if present)
  const saved = loadSavedProfile(email);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    fullName: saved.fullName || "",
    phone: saved.phone || "",
    location: saved.location || "",
    bio: saved.bio || "",
  });

  useEffect(() => {
    // keep form in sync if user changes
    const s = loadSavedProfile(email);
    setForm({
      fullName: s.fullName || "",
      phone: s.phone || "",
      location: s.location || "",
      bio: s.bio || "",
    });
  }, [email]);

  const handleChange = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSave = async () => {
  try {
    saveProfile(email, form); // keep local backup

    if (user?.uid) {
      await updateDoc(doc(db, "users", user.uid), {
        profile: {
          fullName: form.fullName,
          phone: form.phone,
          location: form.location,
          bio: form.bio,
          updatedAt: Date.now()
        }
      });
    }

    setEditing(false);
    alert("Profile saved to database ✅");
  } catch (err) {
    console.error("Profile save failed", err);
    alert("Failed to save profile");
  }
};


  const handleClear = () => {
    const empty = { fullName: "", phone: "", location: "", bio: "" };
    setForm(empty);
    saveProfile(email, empty);
  };

  return (
    <div className="profile-page">
      <div className="profile-header card">
        <div>
          <h2>My Profile</h2>
          <p className="muted">Manage your personal details (local only)</p>
        </div>

        <div className="profile-meta">
          <div className="avatar" aria-hidden>{(form.fullName && form.fullName[0]) || (email[0] || "U")}</div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontWeight: 700 }}>{form.fullName || "Unnamed User"}</div>
            <div className="muted">{email}</div>
            <div className="muted small">{user?.role || "role: student"}</div>
            <div style={{ marginTop: 8 }}>
              {editing ? (
                <>
                  <button className="btn primary" onClick={handleSave}>Save</button>
                  <button className="btn ghost" onClick={() => setEditing(false)} style={{ marginLeft: 8 }}>Cancel</button>
                </>
              ) : (
                <>
                  <button className="btn" onClick={() => setEditing(true)}>Edit Profile</button>
                  <button className="btn ghost" onClick={() => navigate("/dashboard")} style={{ marginLeft: 8 }}>Back</button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="profile-body">
        <div className="profile-form card">
          <h3>Personal information</h3>

          <label>Full name</label>
          <input name="fullName" value={form.fullName} onChange={handleChange} disabled={!editing} />

          <label>Phone</label>
          <input name="phone" value={form.phone} onChange={handleChange} disabled={!editing} />

          <label>Location</label>
          <input name="location" value={form.location} onChange={handleChange} disabled={!editing} />

          <label>Short bio</label>
          <textarea name="bio" value={form.bio} onChange={handleChange} disabled={!editing} rows={4} />

          <div style={{ marginTop: 12 }}>
            <button className="btn" onClick={() => { setEditing(true); }}>Edit</button>
            <button className="btn ghost" onClick={handleClear} style={{ marginLeft: 8 }}>Clear</button>
          </div>
        </div>

        <aside className="profile-side card">
          <h4>Profile summary</h4>
          <p><strong>Name:</strong> {form.fullName || "—"}</p>
          <p><strong>Email:</strong> {email}</p>
          <p><strong>Phone:</strong> {form.phone || "—"}</p>
          <p><strong>Location:</strong> {form.location || "—"}</p>
          <p><strong>Bio</strong></p>
          <p className="muted">{form.bio || "Add a short bio to introduce yourself."}</p>
        </aside>
      </div>
    </div>
  );
}
