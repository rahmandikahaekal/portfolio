'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { apps, icon, type AppId, type Site } from './data';
import Finder from './finder';
import Settings from './settings';
import { widgetViews } from './widgets';
import { useOS } from './state';

/* eslint-disable @next/next/no-img-element */
const Img = ({ name, size }: { name: string; size: number }) => <img src={icon(name)} alt="" width={size} height={size} draggable={false} />;

function Split({ items, value, onPick, children }: { items: [string, string][]; value: string; onPick: (id: string) => void; children: ReactNode }) {
  return (
    <div className="flex h-full max-md:flex-col">
      <nav className="flex shrink-0 gap-1 overflow-auto border-line bg-black/5 p-2 text-[13px] max-md:border-b md:w-48 md:flex-col md:border-r dark:bg-white/5">
        {items.map(([id, label]) => <button key={id} type="button" onClick={() => onPick(id)} className={`whitespace-nowrap rounded-md px-2 py-1.5 text-left ${value === id ? 'bg-[#0a84ff] text-white' : 'hover:bg-black/10 dark:hover:bg-white/10'}`}>{label}</button>)}
      </nav>
      <div className="min-h-0 min-w-0 flex-1 overflow-auto">{children}</div>
    </div>
  );
}

const Body = ({ html }: { html: string }) => <div className="prose-md" dangerouslySetInnerHTML={{ __html: html }} />;

function Blog({ slug }: { slug?: string }) {
  const { site, open } = useOS();
  const post = site.posts.find((p) => p.slug === slug);
  if (post)
    return (
      <article className="mx-auto max-w-2xl p-6">
        <button type="button" onClick={() => open('blog')} className="text-xs text-[#0a84ff]">← Writing log</button>
        <p className="mt-4 text-xs opacity-60">{post.category} · {post.date}</p>
        <h1 className="text-3xl font-bold tracking-tight">{post.title}</h1>
        {post.cover && <img src={post.cover} alt="" className="mt-4 rounded-xl" />}
        <Body html={post.body} />
      </article>
    );
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">Writing log</h1>
      <ul className="mt-4 space-y-3">
        {site.posts.map((p) => (
          <li key={p.slug}>
            <button type="button" onClick={() => open('blog', p.slug)} className="w-full rounded-xl border border-line p-4 text-left hover:border-[#0a84ff]">
              <p className="text-xs opacity-60">{p.category} · {p.date}</p><p className="font-bold">{p.title}</p><p className="text-sm opacity-70">{p.excerpt}</p>
            </button>
          </li>
        ))}
      </ul>
      {!site.posts.length && <p className="mt-4 text-sm opacity-60">Nothing published yet.</p>}
    </div>
  );
}

function Contacts() {
  const { site, open } = useOS();
  const actions: [string, AppId, string][] = [['Mail', 'mail', '✉'], ['CV', 'cv', '▤'], ['Notes', 'notes', '✎']];
  const rows: [string, ReactNode][] = [
    ['work', site.role], ['location', site.location],
    ...(site.email ? [['email', <a key="e" href={`mailto:${site.email}`} className="text-[#0a84ff]">{site.email}</a>] as [string, ReactNode]] : []),
    ...(site.github ? [['GitHub', <a key="g" href={site.github} target="_blank" rel="noopener noreferrer" className="text-[#0a84ff]">@{site.githubUser} ↗</a>] as [string, ReactNode]] : []),
    ...(site.linkedin ? [['LinkedIn', <a key="l" href={site.linkedin} target="_blank" rel="noopener noreferrer" className="text-[#0a84ff]">Profile ↗</a>] as [string, ReactNode]] : []),
    ['note', <span key="n" className="whitespace-pre-line">{site.about}</span>],
  ];
  return (
    <div className="mx-auto max-w-xl p-6">
      <div className="text-center">
        {site.photo && <img src={site.photo} alt={site.name} className="mx-auto h-24 w-24 rounded-full object-cover" />}
        <h1 className="mt-3 text-xl font-bold">{site.name}</h1>
        {site.showBadge && <p className="text-xs text-[#0a84ff]">{site.badge}</p>}
        <div className="mt-3 flex justify-center gap-6">
          {actions.map(([label, app, glyph]) => <button key={app} type="button" onClick={() => open(app)} className="flex flex-col items-center gap-1 text-[11px] text-[#0a84ff]"><span className="grid h-10 w-10 place-items-center rounded-full bg-[#0a84ff] text-lg text-white">{glyph}</span>{label}</button>)}
        </div>
      </div>
      <dl className="mt-5 grid grid-cols-[5rem_1fr] gap-x-4 gap-y-2 border-t border-line pt-4 text-[13px]">
        {rows.flatMap(([k, v]) => [<dt key={`${k}t`} className="text-right opacity-50">{k}</dt>, <dd key={`${k}d`}>{v}</dd>])}
      </dl>
      <h2 className="mt-6 text-xs font-bold uppercase opacity-50">Experience</h2>
      {site.experience.map((e) => (
        <div key={e.company} className="mt-2 rounded-xl border border-line p-3 text-[13px]">
          <p className="flex justify-between font-semibold"><span>{e.role}</span><span className="font-normal opacity-60">{e.period}</span></p>
          <p className="text-[#0a84ff]">{e.company}</p><p className="opacity-70">{e.summary}</p>
        </div>
      ))}
    </div>
  );
}

function Notes() {
  const { site, memo, setMemo } = useOS();
  const notes = [
    { id: 'hello', title: 'Hello 👋', body: `${site.tagline}\n\n${site.about}` },
    ...site.experience.map((e) => ({ id: e.company, title: e.company, body: `${e.role} · ${e.period}\n\n${e.summary}` })),
    { id: 'skills', title: 'Skills', body: site.skills.map((s) => `☐ ${s.name}`).join('\n') },
    { id: 'scratch', title: 'Scratchpad', body: '' },
  ];
  const [id, setId] = useState('hello');
  const note = notes.find((n) => n.id === id)!;
  return (
    <Split value={id} onPick={setId} items={notes.map((n) => [n.id, n.title])}>
      <div className="flex h-full flex-col p-5">
        <h2 className="text-xl font-bold">{note.title}</h2>
        {id === 'scratch' ? <textarea value={memo} onChange={(e) => setMemo(e.target.value)} aria-label="Scratchpad" className="mt-3 min-h-40 flex-1 resize-none bg-transparent outline-none" /> : <p className="mt-3 whitespace-pre-line leading-7">{note.body}</p>}
      </div>
    </Split>
  );
}

function Terminal() {
  const { site, open, close, notify } = useOS();
  const user = site.name.split(' ')[0].toLowerCase();
  const prompt = `${user}@portfolio ~ %`;
  const [lines, setLines] = useState<string[]>(['Type `help` to see what you can do here.']);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [at, setAt] = useState(-1);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    end.current?.scrollIntoView({ block: 'nearest' });
  }, [lines]);

  const commands: Record<string, (args: string[]) => string> = {
    help: () => 'whoami  projects  skills  contact  open <app>  notify <msg>  ls  cat <file>  pwd  date  neofetch  clear  exit',
    whoami: () => `${site.name} — ${site.role}\n${site.tagline}`,
    projects: () => site.projects.map((p) => `${p.slug.padEnd(20)} ${p.title}`).join('\n'),
    skills: () => site.skills.map((s) => s.name).join(', '),
    contact: () => [site.email, site.github, site.linkedin].filter(Boolean).join('\n') || 'No contact details yet.',
    ls: () => 'about.txt  skills.txt  CV.pdf  projects',
    cat: ([f]) => (f === 'about.txt' ? site.about : f === 'skills.txt' ? commands.skills([]) : `cat: ${f ?? ''}: No such file`),
    pwd: () => `/Users/${user}`,
    date: () => new Date().toString(),
    neofetch: () => `${user}@portfolio\n----------------\nOS: Desktop Portfolio\nRole: ${site.role}\nLocation: ${site.location}\nStack: Next.js, React, Tailwind CSS`,
    open: ([a]) => {
      if (!(a in apps)) return `usage: open <${Object.keys(apps).join(' | ')}>`;
      open(a as AppId);
      return `Opening ${apps[a as AppId].name}…`;
    },
    notify: (words) => (notify('terminal', 'Terminal', words.join(' ') || 'Hello!'), 'Notification sent.'),
  };

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const [name, ...args] = input.trim().split(/\s+/);
    setInput('');
    setAt(-1);
    if (input.trim()) setHistory([input, ...history]);
    if (name === 'clear') return setLines([]);
    if (name === 'exit') return close('terminal');
    const out = !name ? '' : Object.hasOwn(commands, name) ? commands[name](args) : `zsh: command not found: ${name}`;
    setLines((l) => [...l, `${prompt} ${input}`, out]);
  }
  function recall(e: React.KeyboardEvent) {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    e.preventDefault();
    const next = Math.max(-1, Math.min(history.length - 1, at + (e.key === 'ArrowUp' ? 1 : -1)));
    setAt(next);
    setInput(history[next] ?? '');
  }
  return (
    <div className="min-h-full bg-[#111114] p-3 font-mono text-[12.5px] text-[#e8e8e8]">
      {lines.map((l, i) => <pre key={i} className="whitespace-pre-wrap font-mono">{l}</pre>)}
      <form onSubmit={submit} className="flex gap-2">
        <span className="whitespace-nowrap text-[#4ade80]">{prompt}</span>
        <input autoFocus value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={recall} aria-label="Command" autoComplete="off" spellCheck={false} className="min-w-0 flex-1 bg-transparent outline-none" />
      </form>
      <div ref={end} />
    </div>
  );
}

function Mail() {
  const { site } = useOS();
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState(`Hi ${site.name.split(' ')[0]},\n\n`);
  return (
    <form className="flex h-full flex-col gap-2 p-4" onSubmit={(e) => { e.preventDefault(); location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`; }}>
      <p className="border-b border-line pb-2 text-sm">To: <span className="rounded bg-[#0a84ff]/20 px-2 py-0.5 text-[#0a84ff]">{site.name}</span></p>
      <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject" aria-label="Subject" className="field" />
      <textarea value={body} onChange={(e) => setBody(e.target.value)} aria-label="Message" className="field min-h-32 flex-1" />
      {site.email ? <button type="submit" className="btn-primary self-end">Send</button> : <p className="text-xs opacity-60">Email address is not set yet. Reach out on {site.github && <a href={site.github} target="_blank" rel="noopener noreferrer" className="text-[#0a84ff]">GitHub</a>}.</p>}
    </form>
  );
}

function CV() {
  const { site } = useOS();
  const h = 'mt-6 border-b border-line pb-1 font-mono text-[11px] uppercase tracking-widest text-[#0a84ff]';
  return (
    <div className="p-6">
      <p className="no-print flex justify-end gap-2">
        {site.resumeUrl && <a href={site.resumeUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">Download</a>}
        <button type="button" onClick={() => print()} className="btn-primary">Print / PDF</button>
      </p>
      <div className="cv-sheet mx-auto max-w-2xl text-sm">
        <p className="font-mono text-[11px] uppercase tracking-widest text-[#0a84ff]">Document / Resume</p>
        <h1 className="mt-2 text-3xl font-bold">{site.name}</h1>
        <p className="opacity-70">{site.role}</p>
        <p className="mt-2">{site.about || site.tagline}</p>
        <p className="mt-2 text-xs opacity-60">{[site.location, site.email, site.github, site.linkedin].filter(Boolean).join(' · ')}</p>
        <h2 className={h}>Experience</h2>
        {site.experience.map((e) => <p key={e.company} className="mt-3"><b>{e.role}</b> · {e.company} <span className="opacity-60">({e.period})</span><br />{e.summary}</p>)}
        <h2 className={h}>Selected projects</h2>
        {site.projects.map((p) => <p key={p.slug} className="mt-3"><b>{p.title}</b> <span className="opacity-60">({p.year})</span><br />{p.summary}</p>)}
        <h2 className={h}>Skills</h2>
        <p className="mt-3">{site.skills.map((s) => s.name).join(' · ')}</p>
      </div>
    </div>
  );
}

function Safari() {
  const { site, open } = useOS();
  const [address, setAddress] = useState('');
  const favorites: [string, AppId, string][] = [['Projects', 'finder', 'folder'], ['Resume', 'cv', 'pdf'], ['Writing', 'blog', 'folder-documents'], ['About', 'contacts', 'contacts']];
  const hits = site.projects.filter((p) => p.title.toLowerCase().includes(address.toLowerCase()));
  return (
    <div>
      <form className="sticky top-0 border-b border-line bg-[var(--window)] p-2" onSubmit={(e) => { e.preventDefault(); if (address) window.open(/^https?:\/\//.test(address) ? address : `https://duckduckgo.com/?q=${encodeURIComponent(address)}`, '_blank', 'noopener'); }}>
        <input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Search or enter website name" aria-label="Address" className="field mx-auto block max-w-md text-center" />
      </form>
      <div className="mx-auto max-w-xl p-6">
        <h2 className="font-bold">Favorites</h2>
        <div className="mt-3 flex flex-wrap gap-5">
          {favorites.map(([label, app, ic]) => <button key={app} type="button" onClick={() => open(app)} className="flex flex-col items-center gap-1 text-xs"><Img name={ic} size={52} />{label}</button>)}
          {site.github && <a href={site.github} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-1 text-xs"><Img name="vscode" size={52} />GitHub</a>}
        </div>
        <h2 className="mt-6 font-bold">Projects</h2>
        {hits.map((p) => <button key={p.slug} type="button" onClick={() => open('finder', p.slug)} className="row block w-full text-left text-sm"><b>{p.title}</b> — {p.summary}</button>)}
      </div>
    </div>
  );
}

export default function AppView({ app, slug }: { app: AppId; slug?: string }) {
  const Weather = widgetViews.weather.view;
  const views: Record<AppId, ReactNode> = {
    finder: <Finder slug={slug} />, blog: <Blog slug={slug} />, contacts: <Contacts />, notes: <Notes />, terminal: <Terminal />,
    mail: <Mail />, cv: <CV />, weather: <div className={`h-full ${widgetViews.weather.className}`}><Weather /></div>, safari: <Safari />, settings: <Settings slug={slug} />,
  };
  return views[app];
}
