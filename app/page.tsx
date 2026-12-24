/* eslint-disable @next/next/no-img-element */
import CopyEmail from "./copy-email";
import { Mark, ToolIcon, ToolList, WithIcons } from "./logos";
import Menu from "./menu";
import RowTitle from "./row-title";
import Scene from "./scene";
import { concepts, links, needs, path, projects, skills } from "./content";
import "./site.css";

const NB = "\u00a0";

function Out() {
  return <span className="sr-only"> (nouvel onglet)</span>;
}

type Screen = { screen: string; video: boolean; alt: string };

// Le cadre reste dans la page (texte alternatif, mise en page) ; la scène y pose l’écran.
function Shot({ s, at, side, slot = 0 }: { s: Screen; at: number; side: number; slot?: number }) {
  return (
    <div
      className="shot"
      data-shot={s.screen}
      data-at={at}
      data-side={side}
      data-slot={slot}
      data-poster={`/media/ecrans/${s.screen}.webp`}
    >
      <img src={`/media/ecrans/${s.screen}.webp`} alt={s.alt} width={1120} height={700} loading="lazy" />
      {s.video ? (
        <video src={`/media/ecrans/${s.screen}.mp4`} muted loop playsInline preload="none" tabIndex={-1} aria-hidden="true" />
      ) : null}
    </div>
  );
}

export default function Home() {
  return (
    <>
      <a className="skip" href="#contenu">
        Aller au contenu
      </a>
      <Scene />

      <header className="top" data-bar="">
        <a className="top-name" href="#haut">
          Rayan Mpondo
        </a>
        <nav className="top-nav" aria-label="Sections">
          <a href="#projets">Projets</a>
          <a href="#savoir-faire">Savoir-faire</a>
          <a href="#parcours">Parcours</a>
        </nav>
        <div className="top-actions">
          <Menu />
          <a className="btn btn-soft top-cv" href={links.cv} download>
            CV en PDF
          </a>
          <a className="btn btn-full" href="#contact">
            Me contacter
          </a>
        </div>
      </header>

      <main id="contenu">
        <section className="hero" id="haut" aria-labelledby="titre">
          <h1 id="titre" className="name" data-name="">
            <span>Rayan</span> <span>Mpondo</span>
          </h1>
          <picture className="hero-photo" data-photo="">
            <img
              src="/media/rayan-lumiere.webp"
              width={1254}
              height={935}
              alt="Rayan Mpondo, en chemise blanche et veste en jean"
              fetchPriority="high"
            />
          </picture>
          <div className="hero-copy" data-step={0} data-on="">
            <p className="claim">
              <span className="line">
                <span>Je transforme des</span>
              </span>{" "}
              <span className="line">
                <span>tâches pénibles</span>
              </span>{" "}
              <span className="line">
                <span>en outils simples.</span>
              </span>
            </p>
            <div className="hero-side">
              <p>
                Bac+5 en stratégie marketing, je cherche une alternance de 12{NB}à{NB}24{NB}mois en{" "}
                <span className="nobr">Île-de-France</span> ou à Montpellier
                <span className="roomy">
                  , pour le Mastère Transformation Digitale, Data et IA de l’ISCOD (candidature en
                  cours)
                </span>
                .
              </p>
              <div className="hero-actions">
                <a className="btn btn-full btn-big" href="#projets">
                  Voir mes projets
                </a>
                <a className="btn btn-soft btn-big" href={links.cv} download>
                  Mon CV en PDF
                </a>
              </div>
            </div>
          </div>
        </section>

        <section className="film" id="projets" data-film="" aria-labelledby="projets-titre">
          <div className="pin" data-pin="">
            <h2 id="projets-titre" className="sr-only">
              Mes projets
            </h2>
            <button type="button" className="pause" data-pause="">
              <span className="pause-off">Mettre les vidéos en pause</span>
              <span className="pause-on">Relancer les vidéos</span>
            </button>
            {projects.map((p, i) => (
              <article key={p.id} className={`project ${i % 2 ? "is-right" : "is-left"}`} data-step={i + 1}>
                <Shot s={p} at={i + 1} side={i % 2 ? 1 : -1} />
                <div className="project-text">
                  <h3>
                    <span className="line">
                      <span>{p.title}</span>
                    </span>
                  </h3>
                  <p className="kind">
                    <Mark of={p.title} />
                    {p.kind}
                  </p>
                  <p className="what">{p.text}</p>
                  <p className="role">{p.role}</p>
                  <a className="btn btn-soft" href={p.url} target="_blank" rel="noreferrer">
                    Voir<span className="btn-name">{NB}{p.title}</span>
                    <Out />
                  </a>
                  {"note" in p && p.note ? <p className="note">{p.note}</p> : null}
                </div>
              </article>
            ))}
            <div className="concepts" data-step={5}>
              <h3>
                <span className="line">
                  <span>Des concepts</span>
                </span>{" "}
                <span className="line">
                  <span>pour essayer</span>
                </span>{" "}
                <span className="line">
                  <span>et apprendre</span>
                </span>
              </h3>
              <p className="concepts-note">Je les ai imaginés et dirigés, des agents d’IA les ont développés.</p>
              <div className="trio">
                {concepts.map((c, i) => (
                  <article key={c.id} className="concept">
                    <Shot s={c} at={5} side={i - 1} slot={i} />
                    <h4>
                      <a href={c.url} target="_blank" rel="noreferrer">
                        {c.title}
                        <Out />
                      </a>
                    </h4>
                    <p>{c.text}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="know" id="savoir-faire" data-know="" aria-labelledby="savoir-titre">
          <div className="pin know-pin">
            <h2 id="savoir-titre">Ce que je peux faire chez vous</h2>
            <ul className="rows">
              {needs.map((n, i) => (
                <li key={n.id} className="row" data-row="" data-on={i === 0 ? "" : undefined}>
                  <h3>
                    <RowTitle label={n.label} index={i} />
                  </h3>
                  <div className="row-more">
                    <div>
                      <p className="row-lead">{n.answer}</p>
                      <dl>
                        {n.proofs.map((q) => (
                          <div key={q.title + q.text}>
                            <dt>
                              <Mark of={q.title} />
                              {q.title}
                            </dt>
                            <dd>{q.text}</dd>
                          </div>
                        ))}
                        <div>
                          <dt>Avec</dt>
                          <dd>
                            <ToolList names={n.tools} />
                          </dd>
                        </div>
                      </dl>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="way" id="parcours" data-way="" aria-labelledby="parcours-titre">
          <div className="way-head">
            <h2 id="parcours-titre">J’apprends en travaillant</h2>
            <p>Depuis 2016, j’ai souvent occupé un poste et suivi une formation en même temps.</p>
          </div>
          <ol className="steps">
            {path.map((s) => (
              <li key={s.company} className="step">
                <p className="date">{s.date}</p>
                <div className="job">
                  <Mark of={s.company} free={s.planned} />
                  <div>
                    <h3>{s.company}</h3>
                    <p className="job-role">{s.role}</p>
                    <p className="job-work">
                      <WithIcons text={s.work} />
                    </p>
                  </div>
                </div>
                {s.study ? (
                  <div className="study">
                    <Mark of={s.study.school} />
                    <div>
                      <h4>{s.study.title}</h4>
                      <p>{s.study.detail}</p>
                    </div>
                  </div>
                ) : null}
              </li>
            ))}
          </ol>
          <div className="tools" id="outils">
            <h2>Mes outils</h2>
            <dl>
              {skills.map((s) => (
                <div key={s.label}>
                  <dt>{s.label}</dt>
                  <dd>
                    <ToolList names={s.tools} />
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="end" id="contact" data-end="" aria-labelledby="contact-titre">
          <div className="end-main">
            <h2 id="contact-titre">
              Une tâche vous fait perdre du temps{NB}? <span className="nobr">Parlons-en.</span>
            </h2>
            <a className="mail" href={`mailto:${links.email}`}>
              {links.email}
            </a>
            <div className="end-actions">
              <CopyEmail email={links.email} />
              <a className="btn btn-soft" href={links.phoneHref}>
                {links.phone}
              </a>
              <a className="btn btn-soft" href={links.linkedin} target="_blank" rel="noreferrer">
                <ToolIcon of="LinkedIn" />
                LinkedIn
                <Out />
              </a>
              <a className="btn btn-soft" href={links.cv} download>
                CV en PDF
              </a>
            </div>
            <dl className="facts">
              <div>
                <dt>Contrat</dt>
                <dd>
                  Alternance de 12{NB}à{NB}24{NB}mois, dès la signature
                </dd>
              </div>
              <div>
                <dt>Lieu</dt>
                <dd>
                  <span className="nobr">Île-de-France</span> ou Montpellier. J’habite à Melun.
                </dd>
              </div>
              <div>
                <dt>Formation visée</dt>
                <dd>ISCOD, Bac+5, 100{NB}% à distance. Candidature en cours.</dd>
              </div>
            </dl>
          </div>
          <footer className="foot">
            <p>Site conçu par Rayan Mpondo et développé avec des agents d’IA.</p>
            <ul>
              <li>
                <a href={links.youtube} target="_blank" rel="noreferrer">
                  <ToolIcon of="YouTube" />
                  YouTube
                  <Out />
                </a>
              </li>
              <li>
                <a href={links.twitch} target="_blank" rel="noreferrer">
                  <ToolIcon of="Twitch" />
                  Twitch
                  <Out />
                </a>
              </li>
              <li>
                <a href={links.instagram} target="_blank" rel="noreferrer">
                  <ToolIcon of="Instagram" />
                  Instagram
                  <Out />
                </a>
              </li>
            </ul>
          </footer>
        </section>
      </main>

    </>
  );
}
