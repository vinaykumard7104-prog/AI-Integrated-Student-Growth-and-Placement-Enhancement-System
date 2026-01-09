import React from "react";
import Particles from "@tsparticles/react";
import { initParticlesEngine } from "@tsparticles/react";
import { useEffect, useState } from "react";
import { loadSlim } from "@tsparticles/slim";

export default function ParticlesBackground() {
  const [init, setInit] = useState(false);

  useEffect(() => {
    initParticlesEngine(async (engine) => {
      await loadSlim(engine);
    }).then(() => {
      setInit(true);
    });
  }, []);

  const options = {
    background: { color: "transparent" },
    particles: {
      number: { value: 50 },
      size: { value: 2 },
      move: { enable: true, speed: 1 },
      links: { enable: true, distance: 120, color: "#ffffff", opacity: 0.25 },
      opacity: { value: 0.6 },
    },
    fullScreen: { enable: false },
  };

  if (!init) return null;

  return (
    <Particles
      id="tsparticles"
      options={options}
      style={{ position: "absolute", inset: 0, zIndex: 0 }}
    />
  );
}
