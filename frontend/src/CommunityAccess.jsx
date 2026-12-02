import React,{useEffect,useState} from 'react';
import {api} from './lib/api';
import {Building2,MessageCircle,ShieldCheck,Accessibility,Send,Info} from 'lucide-react';
import './communityAccess.css';
const criteria=['Step-free entrance / ramps','Accessible washrooms','Elevators and signage','Screen-reader / digital accessibility','HR communication and accommodation process'];
export default function CommunityAccess({notify}) {
 const [company,setCompany]=useState(''),[question,setQuestion]=useState(''),[items,setItems]=useState([]),[busy,setBusy]=useState(false),[message,setMessage]=useState('');
 async function load(){try{const d=await api('/community/scorecards');setItems(d.scorecards||[]);}catch(e){setMessage(e.message);}}
 useEffect(()=>{load();},[]);
 async function ask(e){e.preventDefault();if(!company.trim()||!question.trim())return;setBusy(true);try{await api('/community/questions',{method:'POST',body:JSON.stringify({company,question})});setQuestion('');setMessage('Your question was submitted without attaching your name to the employer-facing question.');}catch(e){setMessage(e.message);}finally{setBusy(false);}}
 return <div className="ca-page"><section className="ca-hero"><div className="ca-icon"><Accessibility size={25}/></div><div><span className="eyebrow">WORKPLACE ACCESSIBILITY</span><h2>Know more about the workplace.</h2><p>Explore accessibility information and ask an employer a question before applying.</p></div></section>
 <section className="ca-panel"><div className="ca-heading"><Building2/><div><h3>Company accessibility scorecards</h3><p>Scorecards are based on submitted workplace feedback, not assumptions.</p></div></div>
 {items.length?items.map(x=><article className="ca-score" key={x.id}><h4>{x.company}</h4><p>{x.reviewCount} verified review(s) · {x.averageScore}/5 average</p>{(x.criteria||[]).map(c=><div className="ca-criterion" key={c.name}><span>{c.name}</span><b>{c.average}/5</b></div>)}</article>):<div className="ca-empty"><ShieldCheck/><b>No verified scorecards yet</b><p>There are no published UDID-verified workplace reviews yet. We will not display unverified ratings as verified feedback.</p></div>}
 <p className="ca-disclaimer"><Info size={14}/> Reviews require a verified UDID status. A profile declaration or UDID reference alone does not count as verification.</p></section>
 <section className="ca-panel"><div className="ca-heading"><MessageCircle/><div><h3>Ask HR anonymously</h3><p>Send a question about accommodations or workplace access without displaying your name in the employer-facing question.</p></div></div>
 <form className="ca-form" onSubmit={ask}><label>Company / organisation<input value={company} onChange={e=>setCompany(e.target.value)} placeholder="Enter company name" required/></label><label>Your question<textarea value={question} onChange={e=>setQuestion(e.target.value)} placeholder="For example: Is screen-reader compatible software available for this role?" rows="4" maxLength="1200" required/></label><button className="primary-btn" disabled={busy}><Send size={15}/>{busy?'Submitting…':'Send anonymous question'}</button></form>{message&&<p className="ca-message" role="status">{message}</p>}</section>
 </div>;
}