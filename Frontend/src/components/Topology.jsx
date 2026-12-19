import React, { useEffect, useRef } from "react";
import cytoscape from "cytoscape";
import { initialComputers } from "../../../shared/scenario.js";
export const colors = {
  healthy: "#54dba5",
  infected: "#ff647c",
  isolated: "#ffb75e",
  restored: "#61b7ff",
  priority: "#bd9aff",
};
export const status = (n) =>
  n.isolated
    ? "isolated"
    : n.infected
      ? "infected"
      : n.restorations
        ? "restored"
        : "healthy";
export const labels = {
  healthy: "Sain",
  infected: "Infecté",
  isolated: "Isolé",
  restored: "Restauré",
  priority: "Prioritaire",
};
export function Legend() {
  return (
    <div className="legend">
      {Object.entries(labels).map(([k, v]) => (
        <span key={k}>
          <i style={{ background: colors[k] }} />
          {v}
        </span>
      ))}
    </div>
  );
}
export default function Topology({ scenario: s, run, selected, onSelect }) {
  const host = useRef(),
    graph = useRef(),
    select = useRef();
  select.current = onSelect;
  useEffect(() => {
    const cy = cytoscape({
      container: host.current,
      elements: [
        ...s.nodes.map((id) => ({
          data: { id: "n:" + id, label: id },
          classes: id === s.priority ? "priority" : "",
        })),
        ...s.edges.map(([a, b]) => ({
          data: { source: "n:" + a, target: "n:" + b },
        })),
      ],
      layout: {
        name: "breadthfirst",
        roots: initialComputers(s).map(id => "n:" + id),
        directed: false,
        boundingBox: { x1: 0, y1: 0, w: 320, h: 640 },
        transform: (node, position) => ({ x: position.y, y: position.x }),
        spacingFactor: 1.15,
        padding: 30,
      },
      style: [
        {
          selector: "node",
          style: {
            label: "data(label)",
            "font-size": 11,
            "font-family": "Consolas, monospace",
            color: "#d4e6ec",
            "text-margin-y": 7,
            "text-valign": "bottom",
            width: 24,
            height: 24,
            "background-color": colors.healthy,
            "border-width": 3,
            "border-color": "#244144",
          },
        },
        {
          selector: ".priority",
          style: { "border-color": colors.priority, "border-width": 5 },
        },
        {
          selector: "edge",
          style: {
            width: 1.8,
            "line-color": "#476372",
            "curve-style": "straight",
          },
        },
        {
          selector: ".chosen",
          style: {
            "underlay-color": "#6cc9ff",
            "underlay-opacity": 0.24,
            "underlay-padding": 7,
          },
        },
      ],
      minZoom: 0.12,
      maxZoom: 3,
      wheelSensitivity: 0.28,
    });
    graph.current = cy;
    cy.on("tap", "node", (e) => select.current?.(e.target.data("label")));
    const observer = new ResizeObserver(() => {
      cy.resize();
      cy.fit(undefined, 30);
    });
    observer.observe(host.current);
    return () => {
      observer.disconnect();
      cy.destroy();
    };
  }, [s]);
  useEffect(() => {
    graph.current.batch(() => {
      for (const n of run.nodes) {
        const el = graph.current.getElementById("n:" + n.id);
        el.style("background-color", colors[status(n)]);
        el.toggleClass("chosen", selected === n.id);
      }
    });
  }, [run, selected, s]);
  return (
    <div
      className="graph"
      ref={host}
      role="img"
      aria-label={"Topologie de " + s.name}
    />
  );
}
