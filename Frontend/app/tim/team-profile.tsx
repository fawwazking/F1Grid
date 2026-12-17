import type teams from '../../data/studio-teams.json';
import { teamProfiles } from './team-profiles';
import { Reveal } from '../reveal';
import { CountUp } from '../count-up';

type Team = Pick<(typeof teams)[number], 'id' | 'fullName' | 'drivers'>;

const factLabels = ['Negara asal', 'Markas', 'Didirikan', 'Debut F1'];

export function TeamProfile({ team }: { team: Team }) {
  const profile = teamProfiles[team.id];
  if (!profile) return null;
  const id = team.id;
  const years = profile.titleYears;

  return (
    <section className="team-profile" aria-labelledby={id + '-profile-title'}>
      <div className="team-profile-inner">
        <Reveal className="team-profile-intro">
          <div>
            <h2 id={id + '-profile-title'}>{team.fullName}</h2>
            <p className="team-profile-lead">{profile.lead}</p>
          </div>
          <dl className="team-profile-facts">
            {profile.facts.map((value, index) => (
              <div key={factLabels[index]}><dt>{factLabels[index]}</dt><dd>{value}</dd></div>
            ))}
          </dl>
        </Reveal>

        <section className="team-profile-part" aria-labelledby={id + '-history-title'}>
          <Reveal><h3 id={id + '-history-title'}>Sejarah tim</h3></Reveal>
          <ol className="team-history">
            {profile.history.map(([period, title, summary]) => (
              <li key={period}>
                <Reveal className="team-history-entry">
                  <span>{period}</span>
                  <div><h4>{title}</h4><p>{summary}</p></div>
                </Reveal>
              </li>
            ))}
          </ol>
          <p className="team-profile-sources">
            {profile.sources.map(source => <a key={source.href} href={source.href}>{source.label}</a>)}
          </p>
        </section>

        <section className="team-profile-part" aria-labelledby={id + '-titles-title'}>
          <Reveal className="team-titles">
            <div>
              <h3 id={id + '-titles-title'}>Gelar konstruktor</h3>
              <p className="team-title-count"><CountUp value={years.length} from={1} /><span className="sr-only"> gelar</span></p>
            </div>
            <div>
              {years.length > 0 ? (
                <>
                  <ol className="team-title-years" aria-label="Tahun juara konstruktor">
                    {years.map(year => <li key={year}>{year}</li>)}
                  </ol>
                  <p className="team-profile-sources">
                    {profile.titleSources?.map(source => <a key={source.href} href={source.href}>{source.label}</a>)}
                  </p>
                </>
              ) : (
                <p className="team-titles-note">
                  Belum pernah juara konstruktor{profile.titlesNote ? '. ' + profile.titlesNote : ''}
                </p>
              )}
            </div>
          </Reveal>
        </section>

        <section className="team-profile-part" aria-labelledby={id + '-drivers-title'}>
          <Reveal>
            <h3 id={id + '-drivers-title'}>Pembalap 2026</h3>
          </Reveal>
          <ul className="team-roster">
            {team.drivers.map((driver, index) => {
              const notes = profile.driverNotes[driver.number];
              return (
                <li key={driver.number}>
                  <Reveal delay={index * 0.08}>
                    <p className="team-driver-number">#{driver.number}</p>
                    <h4>{driver.name}</h4>
                    {notes && <>
                      <p className="team-driver-country">{notes.country}</p>
                      <p>{notes.summary}</p>
                      <a href={notes.profile} aria-label={'Profil Formula 1 ' + driver.name}>Profil Formula 1</a>
                    </>}
                  </Reveal>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </section>
  );
}
