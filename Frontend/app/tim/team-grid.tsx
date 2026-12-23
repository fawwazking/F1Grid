'use client';

import { Suspense, useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { useSearchParams } from 'next/navigation';
import { LazyMotion, MotionConfig, domAnimation } from 'motion/react';
import * as m from 'motion/react-m';
import teams from '../../data/studio-teams.json';
import { TeamProfile } from './team-profile';
import { teamProfiles } from './team-profiles';
import { ContextChat } from '../context-chat';
import { useLanguage } from '../language';

type Team = (typeof teams)[number];
type Engine = ReturnType<typeof import('./studio-engine').createStudio>;
type Phase = 'studio' | 'entering' | 'garage';
type Model = 'idle' | 'loading' | 'ready' | 'unavailable';

const logoColors: Record<string, string> = {
  ferrari: '#ffdf38',
  'red-bull-racing': '#ff536c',
  alpine: '#59caff',
};

function urlTeam() {
  const id = new URLSearchParams(location.search).get('team');
  return teams.find(team => team.id === id);
}

function TeamQuery({ sync }: { sync: () => void }) {
  const id = useSearchParams().get('team');
  useEffect(sync, [id, sync]);
  return null;
}

export function TeamStudio() {
  const { locale, t } = useLanguage();
  const [team, setTeam] = useState<Team>();
  const [phase, setPhase] = useState<Phase>('studio');
  const [model, setModel] = useState<Model>('idle');
  const [hasWebGL, setHasWebGL] = useState(false);
  const host = useRef<HTMLDivElement>(null);
  const options = useRef<HTMLDivElement>(null);
  const viewHeading = useRef<HTMLHeadingElement>(null);
  const engine = useRef<Engine | null>(null);
  const engineFailed = useRef(false);
  const chosen = useRef<{ team: Team; animate: boolean }>(undefined);

  useEffect(() => { engine.current?.updateAccessibilityLabel(); }, [locale]);

  const arrive = useCallback(() => {
    setPhase('garage');
    requestAnimationFrame(() => viewHeading.current?.focus({ preventScroll: true }));
  }, []);

  const showTeam = useCallback((next: Team, animate: boolean) => {
    if (chosen.current && chosen.current.team.id !== next.id) window.scrollTo(0, 0);
    chosen.current = { team: next, animate };
    setTeam(next);
    setModel(engineFailed.current ? 'unavailable' : 'loading');
    setPhase('entering');
    if (engine.current) {
      engine.current.garage({ ...next, titles: teamProfiles[next.id]?.titleYears.length ?? 0 }, arrive, setModel, !animate);
    } else if (engineFailed.current) {
      arrive();
    }
  }, [arrive]);

  const showStudio = useCallback((instant = false) => {
    const previous = chosen.current?.team;
    chosen.current = undefined;
    setTeam(undefined);
    setModel('idle');
    setPhase('studio');
    engine.current?.studio({ instant });
    if (previous) window.scrollTo(0, 0);
    if (previous) requestAnimationFrame(() => {
      options.current?.querySelector<HTMLButtonElement>('[data-team="' + previous.id + '"]')?.focus({ preventScroll: true });
    });
  }, []);

  const syncQuery = useCallback(() => {
    const next = urlTeam();
    if (next?.id === chosen.current?.team.id) return;
    if (next) showTeam(next, false);
    else showStudio();
  }, [showTeam, showStudio]);

  useEffect(() => {
    let cancelled = false;
    const initial = urlTeam();
    if (initial && !chosen.current) showTeam(initial, false);
    import('./studio-engine').then(({ createStudio }) => {
      if (cancelled || !host.current || !options.current) return;
      const marks = [...options.current.querySelectorAll<HTMLElement>('[data-logo]')]
        .map(element => ({ element, id: element.dataset.logo }));
      engine.current = createStudio(host.current, marks);
      setHasWebGL(true);
      if (chosen.current) showTeam(chosen.current.team, chosen.current.animate);
      else engine.current.studio({ intro: true });
    }).catch(() => {
      if (cancelled) return;
      engineFailed.current = true;
      setHasWebGL(false);
      if (chosen.current) {
        setModel('unavailable');
        arrive();
      }
    });
    return () => {
      cancelled = true;
      engine.current?.dispose();
      engine.current = null;
    };
  }, [arrive, showTeam]);

  function pick(next: Team) {
    if (phase !== 'studio') return;
    showTeam(next, true);
    history.pushState(null, '', '/tim?team=' + next.id);
  }

  function back() {
    showStudio();
    history.pushState(null, '', '/tim');
  }

  return (
    <main id="konten" className="team-studio" data-webgl={hasWebGL}
      data-phase={phase} data-model={model} data-team={team?.id}
      style={{ '--studio-accent': team?.accent ?? '#d5d9e1' } as CSSProperties}>
      <Suspense fallback={null}>
        <TeamQuery sync={syncQuery} />
      </Suspense>
      <div className="studio-shell">
        <div className="studio-canvas" ref={host} aria-busy={model === 'loading'} />
        <div className="studio-shade" aria-hidden="true" />
        <h1 className="sr-only" tabIndex={-1} ref={viewHeading}>
          {team && phase === 'garage' ? 'Garage ' + team.name : t('Tim F1', 'F1 Teams')}
        </h1>
        <MotionConfig reducedMotion="user"><LazyMotion features={domAnimation}>
        <div className="studio-options" ref={options} inert={phase !== 'studio'}>
          {teams.map((item, index) => {
            const color = logoColors[item.id] ?? item.accent;
            return (
              <m.button key={item.id} type="button" className="studio-team"
                aria-pressed={team?.id === item.id} aria-disabled={phase !== 'studio'}
                whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 280, damping: 27 }}
                tabIndex={phase === 'studio' ? 0 : -1} data-team={item.id}
                onClick={() => pick(item)}
                onPointerEnter={() => engine.current?.hover(item.id)}
                onPointerLeave={() => engine.current?.hover('')}
                onFocus={() => engine.current?.hover(item.id)}
                onBlur={() => engine.current?.hover('')}
                style={{
                  '--mark-color': color,
                  '--entrance-delay': (80 + index * 55) + 'ms',
                  '--mark-image': 'url(/assets/team-marks/' + item.id + '.png)',
                } as CSSProperties}>
                <span className="studio-mark" data-logo={item.id} data-color={color}
                  data-texture={'/assets/team-marks/' + item.id + '.png'} aria-hidden="true" />
                <span className="sr-only">{item.name}</span>
              </m.button>
            );
          })}
        </div>
        </LazyMotion></MotionConfig>
        {team && phase !== 'studio' && (
          <>
            <button type="button" className="studio-back back-arrow" onClick={back} aria-label={t('Pilih tim lain', 'Choose another team')}><span aria-hidden="true">←</span></button>
            {model === 'unavailable' && <p className="studio-status" role="status">{t('Model 3D belum bisa dimuat.', 'The 3D model could not be loaded.')}</p>}
          </>
        )}
      </div>
      {team && phase === 'garage' && <TeamProfile key={team.id} team={team} />}
      {team && phase === 'garage' && <ContextChat key={team.id} context={{ type: 'team', id: team.id }} name={team.name} accent={team.accent} />}
    </main>
  );
}
