'use client';

import { useEffect, useState } from 'react';
import { fetchHealth, type Health, services, summarise } from '../lib/health';

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8100';
const interval = 5000;

export function Status() {
  const [health, setHealth] = useState<Health | null | undefined>(undefined);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let stopped = false;
    const check = async () => {
      const latest = await fetchHealth(apiUrl);
      if (stopped) return;
      setHealth(latest);
      timer = setTimeout(check, interval);
    };
    check();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, []);

  return (
    <section aria-labelledby="status">
      <h2 id="status" aria-live="polite">
        {summarise(health)}
      </h2>
      <ul>
        {services.map(({ key, name }) => {
          const state = health
            ? health[key]
              ? 'Running'
              : 'Down'
            : health === null
              ? 'Unknown'
              : 'Checking';
          return (
            <li key={key}>
              <span>{name}</span>
              <span className="state" data-state={state}>
                {state}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
