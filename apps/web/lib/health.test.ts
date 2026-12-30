import { expect, test } from 'vitest';
import { fetchHealth, summarise } from './health';

const up = { database: true, queue: true, live_updates: true, calls: true };
const replying =
  (body: unknown, status = 200) =>
  async () =>
    Response.json(body, { status });

test('reads the state of each service', async () => {
  const services = { ...up, calls: false };
  expect(await fetchHealth('http://api', replying({ healthy: false, services }))).toEqual(services);
});

test.each([
  ['an error status', replying({ services: up }, 500)],
  ['an unexpected answer', replying({ hello: 'world' })],
  ['no connection', async () => Promise.reject(new TypeError('Failed to fetch'))],
])('treats %s as unreachable', async (_name, fetcher) => {
  expect(await fetchHealth('http://api', fetcher)).toBeNull();
});

test('says what is wrong in plain words', () => {
  expect(summarise(undefined)).toBe('Checking…');
  expect(summarise(null)).toBe("Can't reach Chobblr");
  expect(summarise(up)).toBe('Everything is running');
  expect(summarise({ ...up, calls: false })).toBe('1 service is down');
  expect(summarise({ ...up, calls: false, queue: false })).toBe('2 services are down');
});
