// src/components/resume/sections/StepPersonal.jsx
import React from 'react';
export default function StepPersonal({ profile, onChange }) {
  return (
    <div>
      <label>Full name<input value={profile.name||''} onChange={e=>onChange({ name: e.target.value })} /></label>
      <label>Title<input value={profile.title||''} onChange={e=>onChange({ title: e.target.value })} /></label>
      <label>Email<input value={profile.email||''} onChange={e=>onChange({ email: e.target.value })} /></label>
      <label>Phone<input value={profile.phone||''} onChange={e=>onChange({ phone: e.target.value })} /></label>
      <label>Location<input value={profile.location||''} onChange={e=>onChange({ location: e.target.value })} /></label>
    </div>
  );
}
