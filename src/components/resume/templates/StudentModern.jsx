export default function StudentModern({ data }) {
  return (
    <div className="a4-sheet-inner">
      <h1>{data.name}</h1>
      <p className="muted">{data.title}</p>

      <h2>Projects</h2>
      {data.projects.map((p, i) => (
        <p key={i}>✔ {p.title} — {p.description}</p>
      ))}

      <h2>Skills</h2>
      <p>{data.skills.join(" • ")}</p>
    </div>
  );
}
