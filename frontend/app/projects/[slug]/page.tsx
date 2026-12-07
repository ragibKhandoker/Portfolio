import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight, CheckCircle2, Github, Globe, Info, Layers, Users } from 'lucide-react';
import { detailsBySlug } from '../../projectDetails';

type Props = { params: Promise<{ slug: string }> };

const slugs = Object.keys(detailsBySlug);

// Every project page is built ahead of time; unknown slugs are a 404
export const dynamicParams = false;
export function generateStaticParams() {
  return slugs.map(slug => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = detailsBySlug[(await params).slug];
  if (!d) return {};
  const title = `${d.title.split(':')[0]} | Ragib Ahsan`;
  return {
    title,
    description: d.tagline,
    openGraph: { title, description: d.tagline, images: [d.image] }
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const d = detailsBySlug[slug];
  if (!d) notFound();

  const name = d.title.split(':')[0];

  return <div className="pd">
    <header className="pd-top">
      <div className="pd-wrap pd-top-inner">
        <Link className="brand" href="/"><span className="brand-mark">RA</span><span className="pd-brand-name">Ragib Ahsan</span></Link>
        <Link className="pd-back" href="/#projects"><ArrowLeft size={16}/>All projects</Link>
      </div>
    </header>

    <main className="pd-wrap">
      <section className="pd-hero">
        <p className="pd-kicker">{d.kind}{d.context && <><i/>{d.context}</>}</p>
        <h1>{name}</h1>
        <p className="pd-tagline">{d.tagline}</p>
        <div className="pd-actions">
          {d.live && <a className="pj-btn primary" href={d.live} target="_blank" rel="noreferrer"><Globe size={15}/><span>Live demo</span><ArrowUpRight size={14} className="pj-arrow"/></a>}
          <a className="pj-btn outline" href={d.github} target="_blank" rel="noreferrer"><Github size={15}/><span>Source code</span><ArrowUpRight size={14} className="pj-arrow"/></a>
        </div>
      </section>

      <figure className="pd-shot">
        <div className="pj-bar"><i/><i/><i/><span>{name}</span></div>
        <Image src={d.image} alt={`${name} screenshot`} width={1440} height={900} sizes="(max-width: 1100px) 100vw, 1080px" priority/>
      </figure>

      <ul className="pd-stats">
        {d.stats.map(s => <li key={s.label}><b>{s.value}</b><span>{s.label}</span></li>)}
      </ul>

      <div className="pd-grid">
        <div className="pd-main">
          <section className="pd-section">
            <h2>Overview</h2>
            {d.overview.map(p => <p key={p.slice(0, 32)}>{p}</p>)}
          </section>

          <section className="pd-section">
            <h2>Key features</h2>
            {d.features.map(group => <div className="pd-feature" key={group.title}>
              <h3>{group.title}</h3>
              <ul>{group.items.map(item => <li key={item}><CheckCircle2 size={17}/><span>{item}</span></li>)}</ul>
            </div>)}
          </section>

          {d.steps && <section className="pd-section">
            <h2>How it works</h2>
            <ol className="pd-steps">{d.steps.map(s => <li key={s}>{s}</li>)}</ol>
          </section>}

          {d.results && <section className="pd-section">
            <h2>Results</h2>
            <div className="pd-table">
              <table>
                <thead><tr>{d.results.headers.map(h => <th key={h}>{h}</th>)}</tr></thead>
                <tbody>{d.results.rows.map((row, i) => <tr key={row[0]} className={i === 0 ? 'best' : undefined}>{row.map((cell, j) => <td key={j}>{cell}</td>)}</tr>)}</tbody>
              </table>
            </div>
            {d.results.note && <p className="pd-note">{d.results.note}</p>}
          </section>}
        </div>

        <aside className="pd-side">
          <section className="pd-card">
            <h2><Layers size={17}/>Tech stack</h2>
            {d.tech.map(t => <div className="pd-tech" key={t.layer}>
              <h3>{t.layer}</h3>
              <ul>{t.items.map(item => <li key={item}>{item}</li>)}</ul>
            </div>)}
          </section>

          {d.team && <section className="pd-card">
            <h2><Users size={17}/>Team</h2>
            <p>{d.team.summary}</p>
            {d.team.myPart && <>
              <h3>What I built</h3>
              <ul className="pd-list">{d.team.myPart.map(item => <li key={item}>{item}</li>)}</ul>
            </>}
          </section>}

          {d.notes && <section className="pd-card">
            <h2><Info size={17}/>Good to know</h2>
            <ul className="pd-list">{d.notes.map(n => <li key={n}>{n}</li>)}</ul>
          </section>}
        </aside>
      </div>
    </main>

    <footer className="pd-wrap pd-footer">
      <Link className="text-link" href="/#projects"><ArrowLeft size={14}/>Back to all projects</Link>
      <span>© Ragib Ahsan</span>
    </footer>
  </div>;
}
