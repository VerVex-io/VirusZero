import React, { useEffect, useRef } from "react";
import { Chart, registerables } from "chart.js";
Chart.register(...registerables);
export default function Trend({ series, second, duration }) {
  const canvas = useRef();
  useEffect(() => {
    const dataset = (data, label, color) => ({
      label,
      data: data.map((p, x) => ({ x, y: p.infected })),
      borderColor: color,
      backgroundColor: color + "20",
      fill: true,
      stepped: true,
      pointRadius: 2,
    });
    const sets = [
      dataset(series, second ? "Plan A" : "Postes infectés", "#ff778e"),
    ];
    if (second) sets.push(dataset(second, "Plan B", "#63d9c1"));
    const chart = new Chart(canvas.current, {
      type: "line",
      data: { datasets: sets },
      options: {
        animation: false,
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: !!second } },
        scales: {
          x: {
            type: "linear",
            min: 0,
            max: duration,
            ticks: { precision: 0, color: "#a5b6c2" },
            grid: { color: "#263442" },
          },
          y: {
            beginAtZero: true,
            suggestedMax: 2,
            ticks: { precision: 0, color: "#a5b6c2" },
            grid: { color: "#263442" },
          },
        },
      },
    });
    return () => chart.destroy();
  }, [series, second, duration]);
  return (
    <div className="chart">
      <canvas ref={canvas} aria-label="Nombre de postes infectés par pas" />
    </div>
  );
}
