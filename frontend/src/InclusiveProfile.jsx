import React, { useEffect, useState } from 'react';
import { api } from './lib/api';
import { BadgeCheck, FileCheck2, HeartHandshake, Save, ShieldAlert, UploadCloud } from 'lucide-react';

const disabilityTypes = ['Locomotor disability','Visual impairment','Hearing impairment','Speech and language disability','Intellectual disability','Specific learning disability','Mental illness','Autism spectrum disorder','Multiple disabilities','Other / prefer not to say'];
const states = ['Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal','Delhi','Jammu and Kashmir','Ladakh','Puducherry'];

export default function InclusiveProfile({ user, onSaved }) {
  const [form, setForm] = useState({
    name: user.name || '', education: user.education || '', experience: user.experience || '', location: user.location || '',
    skills: (user.skills || []).join(', '), interests: (user.interests || []).join(', '),
    disabilityType: user.disabilityType || '', disabilityPercentage: user.disabilityPercentage ?? '',
    disabilityState: user.disabilityState || 'Karnataka',
    accommodations: (user.accommodations || []).join(', '), udidReference: user.udidReference || ''
  });
  const [saving,setSaving]=useState(false),[message,setMessage]=useState(''),[fileName,setFileName]=useState(''),[verificationBusy,setVerificationBusy]=useState(false);
  useEffect(()=>{setForm(f=>({...f,name:user.name||'',education:user.education||'',experience:user.experience||'',location:user.location||'',skills:(user.skills||[]).join(', '),interests:(user.interests||[]).join(', '),disabilityType:user.disabilityType||'',disabilityPercentage:user.disabilityPercentage??'',disabilityState:user.disabilityState||'Karnataka',accommodations:(user.accommodations||[]).join(', '),udidReference:user.udidReference||''}));},[user]);
  const set=(key,value)=>setForm(old=>({...old,[key]:value}));
  async function requestVerification(){setVerificationBusy(true);setMessage('');try{const d=await api('/community/verification-request',{method:'POST',body:JSON.stringify({udidReference:form.udidReference})});const updated={...user,udidStatus:d.udidStatus};localStorage.setItem('us_user',JSON.stringify(updated));onSaved?.(updated);setMessage(d.message);}catch(err){setMessage(err.message||'Could not request verification.');}finally{setVerificationBusy(false);}}
  async function save(e){e.preventDefault();setSaving(true);setMessage('');try{
    const percentage=form.disabilityPercentage===''?'':Number(form.disabilityPercentage);
    if(percentage!==''&&(!Number.isFinite(percentage)||percentage<0||percentage>100))throw new Error('Enter a disability percentage between 0 and 100.');
    const d=await api('/auth/me',{method:'PUT',body:JSON.stringify({...form,disabilityPercentage:percentage,skills:form.skills.split(',').map(x=>x.trim()).filter(Boolean),interests:form.interests.split(',').map(x=>x.trim()).filter(Boolean),accommodations:form.accommodations.split(',').map(x=>x.trim()).filter(Boolean)})});
    localStorage.setItem('us_user',JSON.stringify(d.user));onSaved?.(d.user);setMessage('Your profile has been saved.');
  }catch(err){setMessage(err.message||'Could not save your profile.');}finally{setSaving(false);}}
  return <form className="inclusive-profile panel" onSubmit={save}>
    <div className="inclusive-profile-head"><div><span className="eyebrow">YOUR ACCESS NEEDS MATTER</span><h2>Your inclusive employment profile</h2><p>Share only what you are comfortable sharing. Employers should focus on your skills and the support you need to work well.</p></div><div className="inclusive-profile-mark"><HeartHandshake size={27}/></div></div>
    <section className="profile-section"><h3>Personal and career details</h3><div className="inclusive-fields">
      <label>Full name<input value={form.name} onChange={e=>set('name',e.target.value)} required /></label>
      <label>Education<input value={form.education} onChange={e=>set('education',e.target.value)} placeholder="Your education" /></label>
      <label>Experience / practical work <small>Internships, volunteering, freelance or relevant experience</small><textarea value={form.experience} onChange={e=>set('experience',e.target.value)} placeholder="Fresher, internship experience, volunteering, responsibilities or practical work" /></label>
      <label>Preferred work location<input value={form.location} onChange={e=>set('location',e.target.value)} placeholder="City or remote" /></label>
      <label>State / Union Territory<select value={form.disabilityState} onChange={e=>set('disabilityState',e.target.value)}>{states.map(s=><option key={s}>{s}</option>)}</select></label>
      <label className="wide">Skills <small>Separate with commas</small><textarea value={form.skills} onChange={e=>set('skills',e.target.value)} placeholder="Excel, customer support, Java" /></label>
      <label className="wide">Career interests <small>Separate with commas</small><textarea value={form.interests} onChange={e=>set('interests',e.target.value)} placeholder="Administration, IT support, finance" /></label>
    </div></section>
    <section className="profile-section disability-section"><div className="section-title-icon"><BadgeCheck/><div><h3>Disability and UDID details</h3><p>These details help personalise eligibility information and accessibility support.</p></div></div><div className="inclusive-fields">
      <label>Disability type<select value={form.disabilityType} onChange={e=>set('disabilityType',e.target.value)}><option value="">Select disability type</option>{disabilityTypes.map(s=><option key={s}>{s}</option>)}</select></label>
      <label>Disability percentage (%)<input type="number" min="0" max="100" step="1" value={form.disabilityPercentage} onChange={e=>set('disabilityPercentage',e.target.value)} placeholder="e.g. 40" /><small>Enter the percentage shown on your disability certificate.</small></label>
      <label className="wide">UDID reference (optional)<input value={form.udidReference} onChange={e=>set('udidReference',e.target.value)} placeholder="Enter your UDID reference if you choose" /><small>Do not upload or share your full UDID card in this demo. This app does not verify UDID records yet.</small></label>
      <div className="udid-status"><ShieldAlert size={19}/><div><b>UDID verification: {(user.udidStatus||"not_submitted").replace("_"," ")}</b><span>{user.udidStatus==="pending"?"Your verification request is awaiting administrator review.":user.udidStatus==="verified"?"An administrator has marked your UDID as verified.":"Your reference is not verified. Submitting a request does not automatically verify the document."}</span></div></div><div className="udid-request"><button type="button" className="secondary-btn" onClick={requestVerification} disabled={verificationBusy||!form.udidReference.trim()||user.udidStatus==="verified"}><UploadCloud size={15}/>{verificationBusy?"Submitting…":"Request UDID verification"}</button><small>This demo records a verification request only. It does not upload the UDID card or connect to a government database.</small></div>
      {form.disabilityPercentage!==''&&Number(form.disabilityPercentage)>=0&&Number(form.disabilityPercentage)<=100&&<div className={`profile-eligibility ${Number(form.disabilityPercentage)>=40?'meets':'below'}`} role="status" aria-live="polite"><b>{Number(form.disabilityPercentage)>=40?'Meets the general 40% benchmark threshold':'Below the general 40% benchmark threshold'}</b><span>{Number(form.disabilityPercentage)>=40?'Your entered percentage reaches the general benchmark-disability threshold used in the central government reservation framework.':'Your entered percentage is below the general 40% benchmark-disability threshold.'} This is only an initial guide; disability type, certificate, identified post, vacancy rules and relevant state/central notifications must also be checked.</span></div>}
    </div></section>
    <section className="profile-section"><h3>Workplace accommodations</h3><p className="section-help">List adjustments that help you work comfortably. Example: screen-reader compatible tools, flexible hours, step-free access.</p><label className="full-label">Accommodation needs <textarea value={form.accommodations} onChange={e=>set('accommodations',e.target.value)} placeholder="Screen reader support, accessible washroom, flexible schedule..." /></label></section>
    <div className="profile-save-row"><div role="status" aria-live="polite">{message}</div><button className="primary-btn" type="submit" disabled={saving}><Save size={16}/>{saving?'Saving…':'Save inclusive profile'}</button></div>
  </form>;
}