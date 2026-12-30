import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
const read = name => JSON.parse(readFileSync(resolve(process.cwd(),'content',name+'.json'),'utf8'));
const profile = read('profile');
const entries = name => read(name).filter(x=>x.published===true);
const esc = x => String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clean = x => String(x??'').trim();
const route = (url,base) => {
  const v=clean(url); if(!v)return '';
  if(/^https?:\/\//i.test(v))return v;
  if(/^\/uploads\/[a-z0-9_./% -]+$/i.test(v)&&!v.includes('..'))return base.replace(/\/$/,'')+v;
  return '';
};
const link=(url,label,base,cls='')=>route(url,base)?`<a class="${cls}" href="${esc(route(url,base))}" ${/^http/i.test(url)?'target="_blank" rel="noopener noreferrer"':''}>${esc(label)} <span aria-hidden="true">↗</span></a>`:'';
const tags=s=>`<div class="tags">${clean(s).split(',').filter(Boolean).map(t=>`<span>${esc(t.trim())}</span>`).join('')}</div>`;
const section=(id,kicker,title,description,body)=>`<section class="section" id="${id}"><div class="section-heading"><div><p class="eyebrow">${esc(kicker)}</p><h2>${esc(title)}</h2></div>${description?`<p class="section-intro">${esc(description)}</p>`:''}</div>${body}</section>`;
const image=(src,alt,base,cls='')=>route(src,base)?`<img class="${cls}" src="${esc(route(src,base))}" alt="${esc(alt)}" loading="lazy" decoding="async">`:'';
const empty=(title,body)=>`<div class="empty"><span aria-hidden="true" class="empty-mark">✳</span><div><h3>${esc(title)}</h3><p>${esc(body)}</p></div></div>`;
const dateText = d => /^\d{4}-\d{2}-\d{2}$/.test(d||'') ? new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'}).format(new Date(d+'T00:00:00Z')) : clean(d);
const credentialCard=(x,base)=> {
  const expired=x.expires && x.expires < new Date().toISOString().slice(0,10);
  const status=expired?'Historical credential':'';
  return `<details class="cert-row"><summary>${image(x.image,'',base,'cert-icon')||'<i aria-hidden="true">✦</i>'}<strong>${esc(x.title)}<small>${esc(dateText(x.issued)||x.year)}${status?' · Historical':''}${x.source==='Credly'?'':' · Verification pending'}</small></strong><span aria-hidden="true">+</span></summary><div class="cert-info"><p>${esc(x.issuer)}</p>${x.source==='Credly'?link(x.link,'Verify on Credly',base,'text-link'):''}${x.skills?`<p>${esc(x.skills)}</p>`:''}</div></details>`;
};
const nav=[['home','Overview'],['work','Projects'],['journey','Experience'],['expertise','Expertise'],['credentials','Credentials'],['publications','Publications'],['creative','Interests'],['contact','Contact']];
const projectCard=(p,i,base)=>`<article class="project-card" data-category="${esc(p.category)}"><details name="project">
<summary><strong>${esc(p.title)}</strong><small>${esc(p.summary)}</small><span aria-hidden="true">+</span></summary>
<div class="case">${image(p.image,p.imageAlt,base,'case-photo')}<p><b>${esc(p.category)} · ${esc(p.status)}</b></p><p>${esc(p.challenge)}</p><p>${esc(p.contribution)}</p><p>${esc(p.outcome)}</p>${tags(p.tags)}${link(p.link,'View project',base,'text-link')}</div></details></article>`;
export const title = profile.name+' | '+profile.headline;
export const description = profile.summary;
export function render(base='/'){
const p=profile, projects=entries('projects'), experience=entries('experience'), milestones=entries('milestones'), platforms=entries('platforms'), skills=entries('skills'), education=entries('education'), certs=entries('certifications'), pubs=entries('publications'), interests=entries('interests');
const resumeButton=route(p.resume,base)?`<a class="button resume-download" download="${esc(p.resume.split('/').pop())}" href="${esc(route(p.resume,base))}">Download resume ↓</a>`:'';
const categories=[...new Set(projects.map(x=>x.category))];
return `<a class="skip" href="#main">Skip to content</a><header class="topbar"><div class="top-inner"><a class="brand" href="#home"><span>${esc(p.name)}</span></a><button id="menu" type="button" aria-label="Toggle navigation" aria-expanded="false">Menu <span>☰</span></button><nav id="nav" aria-label="Main navigation">${nav.map(([id,label])=>`<a href="#${id}">${label}</a>`).join('')}</nav><button class="theme" id="theme" type="button" aria-label="Toggle dark mode" title="Toggle dark mode">◐</button></div><div class="progress" aria-hidden="true"></div></header>
<main id="main"><div class="main-wrap"><section class="hero" id="home">
<div>${image(p.portrait,p.portraitAlt||p.name,base,'portrait')}<h1>${esc(p.name)}</h1><h2>${esc(p.headline)}</h2>${clean(p.email)?`<p class="professional-email">${esc(p.email)}</p>`:''}</div><div><p class="hero-intro">${esc(p.summary)}</p><div class="hero-actions"><a class="button primary" href="#work">View projects ↓</a>${resumeButton}</div></div></section>
${section('work','Portfolio','Selected projects',null,`<div class="filters" aria-label="Project categories"><input type="search" aria-label="Search projects and skills" id="search" placeholder="Search projects…"><button class="filter active" data-filter="all" aria-pressed="true">All projects</button>${categories.map(c=>`<button class="filter" data-filter="${esc(c)}" aria-pressed="false">${esc(c)}</button>`).join('')}</div><p id="project-count" class="sr-only" aria-live="polite"></p><p id="no-results" hidden>No matching projects. <button type="button" id="reset-work">Clear filters</button></p><div class="work-list">${projects.map((x,i)=>projectCard(x,i,base)).join('')||empty('Projects coming soon','New work will appear here as it is published.')}</div>`)}
${section('platforms','Enterprise expertise','Featured platforms',null,`<div class="platform-grid">${platforms.map((x,i)=>`<article class="platform-card platform-${i%4}"><h3>${esc(x.title)}</h3><p>${esc(x.description)}</p></article>`).join('')}</div>`)}
${section('about','About','How I work',null,`<div class="about-card"><p>${esc(p.about)}</p></div>`)}
${section('journey','Experience','Career journey','A path from systems analysis to leading enterprise digital delivery.',`<div class="journey-grid"><div class="timeline">${experience.map(x=>`<article class="timeline-item"><div class="timeline-date">${esc(x.period)}</div><div><h3>${esc(x.title)}</h3><p class="org">${esc(x.organization)}</p><p>${esc(x.description)}</p>${tags(x.tags)}</div></article>`).join('')}</div><aside class="milestone-panel"><h3>Professional milestones</h3>${milestones.map(x=>`<div class="milestone"><span>${esc(x.year)}</span><div><h4>${esc(x.title)}</h4><p>${esc(x.description)}</p></div></div>`).join('')}</aside></div>`)}
${section('expertise','Capabilities','Technical skills',null,`<div class="skill-grid">${skills.map((x,i)=>`<article class="skill"><span class="skill-mark" aria-hidden="true">${['✳','↗','◈','⌘','✣','◉'][i%6]}</span><h3>${esc(x.title)}</h3><p>${esc(x.description)}</p></article>`).join('')}</div>`)}
${section('credentials','Learning','Education & credentials','Professional certifications, learning badges and credentials from my public Credly profile.',`<div class="credential-top"><div class="education"><h3>Education</h3><div class="education-rows">${education.map(x=>`<article><span class="date">${esc(x.year)}</span><h4>${esc(x.title)}</h4><p>${esc(x.institution)}</p><p>${esc(x.description)}</p></article>`).join('')}</div></div><div class="cert-panel"><h3>Professional certifications</h3>${certs.filter(x=>x.kind==='Certification').map(x=>credentialCard(x,base)).join('')}</div></div><div class="learning-line"><details class="learning"><summary>Learning & digital badges (${certs.filter(x=>x.kind!=='Certification').length}) <span aria-hidden="true">+</span></summary><div class="mini-grid">${certs.filter(x=>x.kind!=='Certification').map(x=>credentialCard(x,base)).join('')}</div></details>${link(p.credly,'View Credly profile',base,'text-link')}</div>`)}
${section('publications','Research','Publications',null,`<div class="research-list">${pubs.map(x=>`<article><div><p class="pub-date">${esc(x.year)}</p><h3>${esc(x.title)}</h3><p class="venue">${esc(x.venue)}</p></div><div><p>${esc(x.description)}</p>${link(x.link,'Read publication',base,'text-link')}</div></article>`).join('')}</div>`)}
${section('creative','Interests','Beyond technology',null,`<div class="hobbies">${interests.map(x=>`<article><div><h3>${esc(x.title)}</h3><p>${esc(x.description)}</p></div>${image(x.image,x.imageAlt,base,'hobby-art')}</article>`).join('')}</div>`)}
${section('resume','Career profile','Resume',null,`<div class="resume-panel" id="resume-file"><div><h3>${esc(p.name)} — ${esc(p.headline)}</h3><p>${esc(p.role)}</p><p>Explore my experience, skills and qualifications in a recruiter-friendly format.</p></div><div class="hero-actions">${resumeButton?resumeButton:`<a class="button primary" href="#journey">View experience ↗</a><button class="button secondary" id="print-resume" type="button">Print / save as PDF ↓</button>`}</div></div>`)}
<section id="contact" class="contact"><div><p class="eyebrow">Contact</p><h2>Let's connect.</h2><p>Open to conversations about enterprise technology, digital transformation and AI.</p></div><div class="contact-links">${link(p.linkedin,'LinkedIn',base,'button primary')}${link(p.credly,'Credly',base,'button secondary')}${link(p.github,'GitHub',base,'button secondary')}</div></section>
</div></main><a class="to-top" href="#home" aria-label="Back to top" hidden>↑</a><footer><div><p>© ${new Date().getFullYear()} ${esc(p.name)}</p><a href="#home">Back to top ↑</a></div></footer>`;
}
