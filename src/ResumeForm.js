import React, {useState} from "react";

function ResumeForm(){
  const [name, setName] = useState("");
  const [skills, setSkills] = useState("");

  function save(){
    const resume = {name, skills};
    localStorage.setItem("resume", JSON.stringify(resume));
    alert("Saved!");
  }

  return (
    <div>
      <input placeholder="Name" value={name} onChange={e=>setName(e.target.value)} />
      <input placeholder="Skills (comma)" value={skills} onChange={e=>setSkills(e.target.value)} />
      <button onClick={save}>Save</button>
    </div>
  );
}

export default ResumeForm;
