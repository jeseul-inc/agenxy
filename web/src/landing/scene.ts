// The landing's pinned stage (DESIGN.md `## 랜딩`, 2026-11-30 — user: "화면은 제자리에 있는데 텍스트가 아래에서
// 올라오는 것처럼 바뀌고, 펭귄은 … 섹션 화면 안에서 해당 섹션에 정해진 위치로 이동하면서 인포그래픽 요소도 사라졌다가
// 다음 인포그래픽 나타나게"): one screen holds still while the page scrolls through a track; every stop
// (a section, or one of the workflows' examples) owns `STEP_LEN` screens of that scroll. Reaching a
// stop swaps the stage on time (the message rises in, the picture fades over, the penguin walks to its
// spot inside the same frame); the acts run on time (clock.ts). Plain numbers.
import { RELAY, RELAY_BEAT, UNROLL_MS, WAVE_MS } from './acting';
import { STOPS, type SectionId } from './sections';

/** How many screens of scroll one stop of a section holds the stage (the workflows: each example). */
export const STEP_LEN: Record<SectionId, number> = {
  // 2026-11-30 ②: 1.4 screens each (user: "스크롤 길이 1.4배로"); 2026-12-05: +0.5 for every section but the
  // last (user: "마지막 섹션 빼고 섹션별 스크롤 길이 0.5씩 더 늘려줘") — the workflows' examples each get 1.9 too
  hero: 1.9,
  problem: 1.9,
  now: 1.9,
  org: 1.9,
  workflows: 1.9,
  pricing: 1.9,
  contact: 1.4,
};

/** Where each stop starts in the track (screens from its top), in STOPS order. */
export const STEP_STARTS: number[] = STOPS.reduce<number[]>((acc, _st, i) => [...acc, i === 0 ? 0 : acc[i - 1] + STEP_LEN[STOPS[i - 1].section]], []);

/** The scroll the track holds the stage for (screens) — then the pin lets go and the footer comes. */
export const TRACK_LEN = STEP_STARTS[STEP_STARTS.length - 1] + STEP_LEN[STOPS[STOPS.length - 1].section];

/**
 * The stop for the stops' tops on the screen (px — each stop's anchor, in order): the last one the
 * page has reached (its top at or above the top of the screen). Above the first: the first.
 */
export function stepFor(tops: number[]): number {
  let at = 0;
  for (let i = 0; i < tops.length; i++) if (tops[i] <= 1) at = i;
  return at;
}

/**
 * The stage changes at most once per this many ms (ms): a fast flick through several stops shows the
 * one it lands on instead of flashing each one between (the last change always comes through).
 */
export const STEP_SETTLE_MS = 160;

/** The stage's swap (ms — landing.css): the old message leaves upward, the new one rises in from below. */
export const SWAP = { leave: 280, rise: 600, riseDelay: 180, stagger: 70, fadeIn: 400, fadeOut: 260 } as const;

/** 문제: the question and the general AI's answer come in first (ms), then the penguin points at the undone steps. */
export const ASK_MS = 720;

/** 왜 지금: the two lines and the bracket draw in first (ms), then the penguin points at the gap. */
export const GAP_DRAW_MS = 720;
/** The pointing, out and back (ms — relayHand). */
export const POINT_MS = RELAY.reach + RELAY_BEAT + RELAY.release + 480;
export const WAVE_TOTAL_MS = WAVE_MS + 300;

/** How long each scene's act is (ms — the workflows play one example per third, each flow.ts long). */
export const SCENE_MS: Record<Exclude<SectionId, 'workflows'>, number> = {
  hero: WAVE_TOTAL_MS,
  problem: ASK_MS + POINT_MS,
  now: GAP_DRAW_MS + POINT_MS,
  org: UNROLL_MS + 120,
  pricing: POINT_MS,
  contact: WAVE_TOTAL_MS,
};
