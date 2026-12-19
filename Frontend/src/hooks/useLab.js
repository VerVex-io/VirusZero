import { useEffect, useRef, useState } from "react";
import { api, message } from "../services/api";
import { initialComputers } from "../../../shared/scenario.js";
export default function useLab() {
  const [catalog, setCatalog] = useState([]),
    [session, setSession] = useState(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const [playing, play] = useState(false),
    [speed, setSpeed] = useState(800),
    [selected, select] = useState("");
  const lock = useRef(false);
  async function request(fn) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      return await fn();
    } catch (e) {
      setError(message(e));
      play(false);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  async function load(s, actions = []) {
    return request(async () => {
      play(false);
      const { data } = await api.post("/simulation", {
        scenario: s,
        actions,
        until: 0,
      });
      select(initialComputers(s)[0]);
      setSession({ scenario: s, actions, run: data });
      return true;
    });
  }
  useEffect(() => {
    async function init() {
      try {
        const { data } = await api.get("/scenarios");
        setCatalog(data);
        await load(data[0]);
      } catch (e) {
        setError(message(e));
      }
    }
    init();
  }, []);
  async function step() {
    if (!session || session.run.time >= session.scenario.duration) {
      play(false);
      return;
    }
    return request(async () => {
      const until = session.run.time + 1;
      const { data } = await api.post("/simulation", { ...payload(), until });
      setSession({ ...session, run: data });
      if (until === session.scenario.duration) play(false);
    });
  }
  useEffect(() => {
    if (!playing || busy) return;
    const timer = setTimeout(step, speed);
    return () => clearTimeout(timer);
  }, [playing, busy, speed, session]);
  function payload() {
    return {
      scenario: session.scenario,
      actions: session.actions,
      until: session.run.time,
    };
  }
  async function decide(type, time, advance) {
    return request(async () => {
      play(false);
      const { data } = await api.post("/actions", {
        ...payload(),
        until: advance ? time : session.run.time,
        decision: { node: selected, type, time },
      });
      setSession({ ...session, ...data });
    });
  }
  return {
    catalog,
    setCatalog,
    session,
    error,
    setError,
    busy,
    playing,
    play,
    speed,
    setSpeed,
    selected,
    select,
    load,
    step,
    decide,
    payload,
  };
}
