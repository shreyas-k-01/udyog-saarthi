import React, { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, MapPin, BriefcaseBusiness, ExternalLink, ChevronDown, ShieldCheck, Info } from 'lucide-react';
import './jobDiscovery.css';

const features = (job) => Array.isArray(job.accessibilityFeatures) ? job.accessibilityFeatures : [];
export default function JobDiscovery({ jobs=[], candidate=true, apply, onGuide }) {
  const [query,setQuery]=useState(''), [where,setWhere]=useState(''), [work,setWork]=useState('all'), [access,setAccess]=useState('all'), [expanded,setExpanded]=useState('');
  const visible=useMemo(()=>jobs.filter(j=>{
    const text=[j.title,j.company,j.description,j.category,...(j.skills||[])].join(' ').toLowerCase();
    const location=String(j.location||'').toLowerCase();
    return (!query||text.includes(query.toLowerCase())) && (!where||location.includes(where.toLowerCase())) &&
      (work==='all'||(work==='remote'&&j.remote)||(work==='hybrid'&&String(j.workMode||'').toLowerCase()==='hybrid')||(work==='onsite'&&!j.remote&&String(j.workMode||'onsite').toLowerCase()==='onsite')) &&
      (access==='all'||(access==='listed'&&features(j).length>0)||(access==='screenreader'&&features(j).some(x=>/screen reader/i.test(x)))||(access==='stepfree'&&features(j).some(x=>/step.free|ramp|lift|elevator/i.test(x)))) ;
  }),[jobs,query,where,work,access]);
  return <div className="jd-page">
    <section className="jd-intro"><div><span className="jd-kicker">ACCESSIBLE OPPORTUNITY SEARCH</span><h2>Find work that works for you.</h2><p>Search roles and review the accessibility information employers have actually supplied.</p></div><div className="jd-count">{visible.length}<small>matching roles</small></div></section>
    <section className="jd-filters" aria-label="Job filters">
      <label className="jd-search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Job title, company or skill"/></label>
      <label><span>State / location</span><input value={where} onChange={e=>setWhere(e.target.value)} placeholder="e.g. Karnataka"/></label>
      <label><span>Work arrangement</span><select value={work} onChange={e=>setWork(e.target.value)}><option value="all">All arrangements</option><option value="remote">Remote</option><option value="hybrid">Hybrid</option><option value="onsite">On-site</option></select></label>
      <label><span>Accessibility information</span><select value={access} onChange={e=>setAccess(e.target.value)}><option value="all">Any / not specified</option><option value="listed">Employer details provided</option><option value="screenreader">Screen-reader support listed</option><option value="stepfree">Step-free access listed</option></select></label>
    </section>
    <p className="jd-note"><Info size={15}/> A missing accessibility tag means information has not been supplied; it does not mean a workplace is inaccessible. Reservation eligibility is vacancy-specific and is not inferred from a job title.</p>
    <div className="jd-results">{visible.map(job=><article className="jd-card" key={job.id}>
      <div className="jd-card-top"><div className="jd-logo">{String(job.company||'U').slice(0,1).toUpperCase()}</div><div className="jd-company"><b>{job.company}</b><small>{job.source}{job.isDemo?' · Demo listing':''}</small></div>{job.remote&&<span className="jd-tag">Remote</span>}</div>
      <h3>{job.title}</h3><div className="jd-meta"><span><MapPin size={14}/>{job.location||'Location not specified'}</span><span><BriefcaseBusiness size={14}/>{job.type||'Type not specified'}</span></div>
      <p>{job.description?.slice(0,220)}{job.description?.length>220?'…':''}</p>
      <div className="jd-tags">{(job.skills||[]).slice(0,5).map(x=><span key={x}>{x}</span>)}{features(job).map(x=><span className="jd-access" key={x}><ShieldCheck size={12}/>{x}</span>)}{!features(job).length&&<span className="jd-unknown">Accessibility details not supplied</span>}</div>
      {expanded===job.id&&<div className="jd-detail"><b>Accessibility & accommodations</b><p>{job.accommodationInfo||'The employer has not supplied specific accommodation information for this listing. Contact the employer before applying to discuss your requirements.'}</p><b>Reservation information</b><p>{job.reservationInfo||'No verified 4% reservation information is attached to this external listing. Confirm vacancy eligibility with the recruiting organisation.'}</p></div>}
      <div className="jd-actions"><button className="secondary-btn small-btn" onClick={()=>setExpanded(expanded===job.id?'':job.id)}>{expanded===job.id?'Hide details':'Accessibility & role details'} <ChevronDown size={14}/></button>{candidate&&<button className="primary-btn small-btn" onClick={()=>apply(job)}>Apply / Track</button>}{candidate&&onGuide&&<button className="secondary-btn small-btn" onClick={()=>onGuide(job)}>Skill guidance</button>}{job.url&&job.url!=='#'&&<a className="external-link" href={job.url} target="_blank" rel="noreferrer">Original listing <ExternalLink size={13}/></a>}</div>
    </article>)}</div>
    {!visible.length&&<div className="jd-empty"><SlidersHorizontal/><h3>No matching opportunities</h3><p>Try clearing a filter or broadening your search.</p><button className="secondary-btn" onClick={()=>{setQuery('');setWhere('');setWork('all');setAccess('all');}}>Clear filters</button></div>}
  </div>;
}