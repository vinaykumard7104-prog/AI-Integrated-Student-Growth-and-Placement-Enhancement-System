export default function StudentATS({ data }) {
  return (
    <div className="a4-sheet-inner">
      <h1>{data.name}</h1>
      <p>{data.email} | {data.phone} | {data.location}</p>

      <h2>Summary</h2>
      <p>{data.summary}</p>

      <h2>Skills</h2>
      <p>{data.skills.join(", ")}</p>

      <h2>Projects</h2>
      {data.projects.map((p, i) => (
        <p key={i}><b>{p.title}</b> — {p.description}</p>
      ))}

      <h2>Education</h2>
      <p>{data.education}</p>
    </div>
  );
}
