// Section 3 of the landing (DESIGN.md `## 랜딩` — AI 팀): the bundled team as a picture. Since 2026-12-05
// (user: "AI 팀 조직도 원형으로 개선. 대표는 임원한테 말하는데, 에이전트는 swarm 구조로, 임원이랑 각 에이전트들은
// 서로 협업함. 임원은 core팀인데 core팀에 fde 에이전트도 추가") a circle, not a tree:
//   - the owner above it, with the approval check, and one line down to Chief — the owner talks to Chief only;
//   - the core team in the middle: Chief and FDE (on the landing only for now — the product adds the
//     agent later, so FDE is not in the roster; user, 2026-12-05);
//   - every other agent on a ring around them, team by team (a gap and the team's name between teams),
//     as penguin faces (names are the tooltips and the team modal) plus the example team member in
//     business and brand (a round person, never a penguin — PRD §3.5.2 ③);
//   - a swarm, not a hierarchy: lines from the core to every agent, between neighbours on the ring and
//     across it — everyone works with everyone.
// The geometry is plain numbers on a 400 × 420 box (`orgCircle`), placed in % so the paper can be any
// width. Each team's name (and the top) is a button that opens the team modal at that team. On the
// live landing the chart is the paper the penguin unrolls (Acts.tsx `ScrollAct`).
import { useState, type CSSProperties, type ReactNode } from 'react';
import { AgentIcon } from '../characters/PenguinIcon';
import { teamColor } from '../characters/colors';
import { Modal } from '../components/Modal';
import { useI18n } from '../i18n';
import { ICON } from '../icons';
import { agentName } from '../lib/agentNames';
import { teamName } from '../lib/names';
import { AGENT_COUNT, TEAMS } from './catalog';
import { TeamStrip } from './TeamStrip';
import { PEOPLE, PersonFace } from './people';

/** Which team the modal opened at: a team id, `null` for all of them, `undefined` = closed. */
export type TeamModalAt = string | null | undefined;

/** The team modal and a way to open it — the org chart's rows and the "see all" button share it. */
export function useTeamModal(): { open: (at: string | null) => void; modal: ReactNode } {
  const { t } = useI18n();
  const [at, setAt] = useState<TeamModalAt>(undefined);
  const title = t('landing.team.title', { n: AGENT_COUNT, teams: TEAMS.length });
  const modal =
    at === undefined ? null : (
      <Modal label={title} onClose={() => setAt(undefined)} className="landing-team-modal">
        <header className="landing-team-modal-head">
          <h2>{title}</h2>
          <p>{t('landing.org.note')}</p>
        </header>
        <TeamStrip start={at} />
      </Modal>
    );
  return { open: setAt, modal };
}

/** The box the circle is laid out in (px of a 400-wide chart; placed in %). */
export const ORG_BOX = { w: 400, h: 420 } as const;
const CENTRE = { x: 200, y: 236 };
const OWNER = { x: 200, y: 30 };
/** The ring's radius, the team names' radius, the core's ring. */
const RING = 132;
const LABEL_R = 172;
const CORE_R = 40;
/** The top of the ring stays open for the owner's line (degrees); a team gap is this many face slots. */
const TOP_GAP = 46;
const TEAM_GAP = 0.9;

export interface OrgSpot {
  x: number;
  y: number;
}

/**
 * Where every face on the ring goes and where each team's name sits: the teams in order, clockwise
 * from just right of the top, an even step between faces and a wider one between teams.
 */
export function orgCircle(sizes: number[]): { faces: OrgSpot[][]; labels: (OrgSpot & { side: 'left' | 'right' | 'centre' })[] } {
  const total = sizes.reduce((a, b) => a + b, 0);
  const units = total - 1 + (sizes.length - 1) * TEAM_GAP;
  const step = (360 - TOP_GAP) / Math.max(1, units);
  const at = (deg: number, r: number): OrgSpot => {
    const rad = ((deg - 90) * Math.PI) / 180;
    return { x: CENTRE.x + r * Math.cos(rad), y: CENTRE.y + r * Math.sin(rad) };
  };
  let deg = TOP_GAP / 2;
  const faces: OrgSpot[][] = [];
  const labels: (OrgSpot & { side: 'left' | 'right' | 'centre' })[] = [];
  sizes.forEach((n, ti) => {
    const first = deg;
    const row: OrgSpot[] = [];
    for (let i = 0; i < n; i++) {
      row.push(at(deg, RING));
      deg += step;
    }
    const mid = (first + (deg - step)) / 2;
    const p = at(mid, LABEL_R);
    const side = Math.abs(p.x - CENTRE.x) < 30 ? 'centre' : p.x > CENTRE.x ? 'right' : 'left';
    labels.push({ ...p, side });
    faces.push(row);
    deg += (ti < sizes.length - 1 ? TEAM_GAP : 0) * step;
  });
  return { faces, labels };
}

const pct = (p: OrgSpot): CSSProperties => ({ left: `${(p.x / ORG_BOX.w) * 100}%`, top: `${(p.y / ORG_BOX.h) * 100}%` });

export function LandingOrgChart({ onOpen }: { onOpen: (at: string | null) => void }) {
  const { t, locale } = useI18n();
  const chief = TEAMS.find((g) => g.team === 'core')?.agents[0];
  const teams = TEAMS.filter((g) => g.team !== 'core');
  const members = teams.map((g) => [...g.agents.map((a) => ({ kind: 'agent' as const, a })), ...((PEOPLE as readonly string[]).includes(g.team) ? [{ kind: 'person' as const }] : [])]);
  const { faces, labels } = orgCircle(members.map((m) => m.length));
  const ring = faces.flat();
  const chiefAt = { x: CENTRE.x - 17, y: CENTRE.y - 4 };
  const fdeAt = { x: CENTRE.x + 17, y: CENTRE.y - 4 };
  // the swarm: the core to everyone, neighbours on the ring, and chords across it
  const spokes = ring.map((p) => `M${CENTRE.x} ${CENTRE.y} L${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const around = ring.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') + ' Z';
  const chords = ring
    .map((p, i) => {
      const q = ring[(i + 5) % ring.length];
      return `M${p.x.toFixed(1)} ${p.y.toFixed(1)} L${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="landing-org" data-testid="landing-org" data-layout="circle">
      <svg className="landing-org-swarm" viewBox={`0 0 ${ORG_BOX.w} ${ORG_BOX.h}`} preserveAspectRatio="none" aria-hidden="true">
        <path className="is-chord" d={chords} />
        <path className="is-spoke" d={spokes} />
        <path className="is-ring" d={around} />
        <circle className="is-core" cx={CENTRE.x} cy={CENTRE.y} r={CORE_R} />
        <path className="is-owner" d={`M${OWNER.x} ${OWNER.y + 18} L${CENTRE.x} ${CENTRE.y - CORE_R}`} />
      </svg>
      <button type="button" className="landing-org-top" onClick={() => onOpen('core')} aria-label={`${t('org.top')} · ${t('landing.team.open')}`}>
        <span className="landing-org-node is-owner" data-org="owner" style={pct(OWNER)}>
          <span className="landing-org-avatar" aria-hidden="true">
            <ICON.owner />
          </span>
          {t('role.owner')}
          <ICON.done size={16} className="landing-org-approves" aria-hidden="true" />
        </span>
        {chief && (
          <span className="landing-org-node is-core" data-org="chief" style={pct(chiefAt)}>
            <AgentIcon agent={chief.id} team="core" size={28} label="" />
            <span className="landing-org-name">{agentName(chief.id, locale, chief)}</span>
          </span>
        )}
        <span className="landing-org-node is-core" data-org="fde" style={pct(fdeAt)} title={t('landing.org.fde.title')}>
          <AgentIcon agent="fde" team="core" size={28} label="" />
          <span className="landing-org-name">{t('landing.org.fde')}</span>
        </span>
      </button>
      <ul className="landing-org-teams" aria-label={t('org.departments')}>
        {teams.map((g, ti) => {
          const name = teamName(g.team, t);
          const label = labels[ti];
          return (
            <li key={g.team} data-org="dept" style={{ '--team': teamColor(g.team) } as CSSProperties}>
              <button
                type="button"
                className={`landing-org-team is-${label.side}`}
                style={pct(label)}
                data-roles={g.agents.map((agent) => agentName(agent.id, locale, agent)).join(' · ')}
                onClick={() => onOpen(g.team)}
                aria-label={`${name} ${t('org.deptCount', { n: g.agents.length })} · ${t('landing.team.open')}`}
              >
                <span className="landing-org-label">
                  <span className="landing-dot" data-org-pin aria-hidden="true" />
                  {name}
                </span>
              </button>
              <span className="landing-org-faces">
                {members[ti].map((m, i) =>
                  m.kind === 'agent' ? (
                    <span className="landing-org-face" key={m.a.id} title={agentName(m.a.id, locale, m.a)} style={pct(faces[ti][i])}>
                      <AgentIcon agent={m.a.id} team={m.a.team} size={20} label="" />
                    </span>
                  ) : (
                    <span className="landing-org-face is-person" key="person" data-person title={t('landing.org.person')} style={pct(faces[ti][i])}>
                      <PersonFace size={20} />
                    </span>
                  ),
                )}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
