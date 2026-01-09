import { useState } from "react";
import { motion } from "framer-motion";

export default function JobFormModal({ onSubmit, onClose }) {
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");

  return (
    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
      <h3>Create Job</h3>
      <input placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} />
      <input placeholder="Location" value={location} onChange={e => setLocation(e.target.value)} />
      <button onClick={() => onSubmit({ title, location })}>Create</button>
      <button onClick={onClose}>Cancel</button>
    </motion.div>
  );
}
