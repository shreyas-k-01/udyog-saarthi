import React, { useMemo, useState, useEffect } from 'react';
import './publicLanding.css';

const categories = ['Blindness and low vision','Deaf and hard of hearing','Locomotor disability','Autism / intellectual / specific learning / mental illness','Multiple disabilities'];
const states = ['Andhra Pradesh','Assam','Bihar','Delhi','Gujarat','Karnataka','Kerala','Maharashtra','Odisha','Punjab','Rajasthan','Tamil Nadu','Telangana','Uttar Pradesh','West Bengal'];
const words = {
 en: ['Inclusive employment, built around you','Your ability deserves the right opportunity.','Discover employment opportunities, understand accessibility at work, and move forward with confidence.','Explore opportunities','Sign in','Create account','Reservation eligibility guide','Check the central benchmark-disability threshold under Section 34 of the RPwD Act, 2016.','Disability percentage','Disability category','State / Union Territory','Check eligibility'],
 hi: ['समावेशी रोजगार, आपके लिए','आपकी क्षमता सही अवसर की हकदार है।','रोजगार के अवसर खोजें, कार्यस्थल की सुगमता समझें और आत्मविश्वास के साथ आगे बढ़ें।','अवसर देखें','लॉग इन','खाता बनाएं','आरक्षण पात्रता मार्गदर्शिका','RPwD अधिनियम, 2016 की धारा 34 के तहत केंद्रीय बेंचमार्क दिव्यांगता सीमा देखें।','दिव्यांगता प्रतिशत','दिव्यांगता श्रेणी','राज्य / केंद्र शासित प्रदेश','पात्रता जांचें'],
 kn: ['ಸಮಾವೇಶಿತ ಉದ್ಯೋಗ','ನಿಮ್ಮ ಸಾಮರ್ಥ್ಯಕ್ಕೆ ಸರಿಯಾದ ಅವಕಾಶ ಬೇಕು.','ಉದ್ಯೋಗಾವಕಾಶಗಳನ್ನು ಹುಡುಕಿ, ಕೆಲಸದ ಸ್ಥಳದ ಪ್ರವೇಶಸೌಲಭ್ಯ ತಿಳಿದು ಆತ್ಮವಿಶ್ವಾಸದಿಂದ ಮುಂದುವರಿಯಿರಿ.','ಅವಕಾಶಗಳನ್ನು ನೋಡಿ','ಲಾಗಿನ್','ಖಾತೆ ತೆರೆಯಿರಿ','ಮೀಸಲಾತಿ ಅರ್ಹತಾ ಮಾರ್ಗದರ್ಶಿ','RPwD ಕಾಯ್ದೆ 2016ರ ಕಲಂ 34ರ ಕೇಂದ್ರ ಮಾನದಂಡದ ಅಂಗವೈಕಲ್ಯ ಮಿತಿಯನ್ನು ಪರಿಶೀಲಿಸಿ.','ಅಂಗವೈಕಲ್ಯದ ಶೇಕಡಾವಾರು','ಅಂಗವೈಕಲ್ಯದ ವರ್ಗ','ರಾಜ್ಯ / ಕೇಂದ್ರಾಡಳಿತ ಪ್ರದೇಶ','ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ']
};

export default function PublicLanding({ onSignIn, onRegister }) {
 const [lang,setLang]=useState('en'),[font,setFont]=useState(1),[contrast,setContrast]=useState(false),[reduce,setReduce]=useState(false);
 const [percent,setPercent]=useState('40'),[category,setCategory]=useState(categories[0]),[state,setState]=useState('Karnataka'),[show,setShow]=useState(false);
 const t=words[lang];
 useEffect(()=>{document.documentElement.lang=lang==='hi'?'hi':lang==='kn'?'kn':'en';document.documentElement.dataset.a11yText=String(font);document.body.classList.toggle('a11y-high-contrast',contrast);document.documentElement.classList.toggle('reduce-motion',reduce);return()=>{document.body.classList.remove('a11y-high-contrast');document.documentElement.classList.remove('reduce-motion');};},[lang,font,contrast,reduce]);
 const eligible=useMemo(()=>{const n=Number(percent);return Number.isFinite(n)&&n>=40&&n<=100;},[percent]);
 return <div className="public-site">
  <a className="public-skip" href="#public-main">Skip to main content</a>
  <div className="public-access-bar"><b>Accessibility</b><div className="public-access-controls">
   <button onClick={()=>setFont(v=>Math.max(0,v-1))} aria-label="Decrease text size">A−</button><button onClick={()=>setFont(1)}>A</button><button onClick={()=>setFont(v=>Math.min(2,v+1))} aria-label="Increase text size">A+</button>
   <button aria-pressed={contrast} onClick={()=>setContrast(v=>!v)}>High contrast</button><button aria-pressed={reduce} onClick={()=>setReduce(v=>!v)}>Reduce motion</button>
   <label>Language <select value={lang} onChange={e=>setLang(e.target.value)}><option value="en">English</option><option value="hi">हिंदी</option><option value="kn">ಕನ್ನಡ</option></select></label>
  </div></div>
  <header className="public-nav"><a className="public-brand" href="#top">✦ udyog<span>.</span><small>SAARTHI</small></a><nav><a href="#how">How it works</a><a href="#eligibility">{t[6]}</a><button onClick={onSignIn}>{t[4]}</button><button className="public-register" onClick={onRegister}>{t[5]}</button></nav></header>
  <main id="public-main" tabIndex="-1">
   <section className="public-hero" id="top"><div className="public-hero-copy"><div className="public-eyebrow">{t[0]}</div><h1>{t[1]}</h1><p>{t[2]}</p><div className="public-actions"><button onClick={onRegister}>{t[3]}</button><a href="#eligibility">Check reservation eligibility →</a></div><div className="public-points"><span>✓ Government reservation information</span><span>✓ Accessibility-aware job discovery</span><span>✓ Candidate-first career support</span></div></div><div className="public-art" aria-hidden="true"><span>♿</span><b>Opportunity for everyone</b><small>Skills · Access · Inclusion</small></div></section>
   <section className="public-features" id="how"><article><b>01</b><h2>Find inclusive work</h2><p>Explore opportunities with clear accessibility information.</p></article><article><b>02</b><h2>Show your strengths</h2><p>Build your profile and receive practical resume feedback.</p></article><article><b>03</b><h2>Apply with confidence</h2><p>Track applications and understand employer response timelines.</p></article></section>
   <section className="public-eligibility" id="eligibility"><div><div className="public-eyebrow">KNOW YOUR RIGHTS</div><h2>{t[6]}</h2><p>{t[7]}</p><p className="public-law">Section 34 of the RPwD Act provides not less than 4% reservation in vacancies in government establishments for persons with benchmark disabilities. The general benchmark threshold is 40% of a specified disability. Category-wise allocation and identified posts also matter.</p><a href="https://www.indiacode.nic.in/bitstream/123456789/19015/1/rpwd_act_2016.pdf" target="_blank" rel="noreferrer">Read the official RPwD Act, 2016 ↗</a></div>
    <div className="public-checker"><label>{t[8]}<input type="number" min="0" max="100" value={percent} onChange={e=>{setPercent(e.target.value);setShow(false);}} /></label><label>{t[9]}<select value={category} onChange={e=>{setCategory(e.target.value);setShow(false);}}>{categories.map(x=><option key={x}>{x}</option>)}</select></label><label>{t[10]}<select value={state} onChange={e=>{setState(e.target.value);setShow(false);}}>{states.map(x=><option key={x}>{x}</option>)}</select></label><button onClick={()=>setShow(true)}>{t[11]}</button>
    {show&&<div className={eligible?'public-result yes':'public-result no'} role="status" aria-live="polite">{Number(percent)>=0&&Number(percent)<=100?(eligible?'You meet the general 40% benchmark-disability percentage threshold for consideration under the central reservation framework.':'Based on the percentage entered, you do not meet the general 40% benchmark-disability threshold for Section 34 reservation.'):'Enter a valid percentage from 0 to 100.'}<small>Category: {category}. State: {state}. This checker does not assess state-specific rules, post identification, certificate validity or a particular vacancy. Verify with the recruiting authority.</small></div>}
    <p className="public-note">Informational guide only, not an official eligibility decision. State notifications and individual vacancy rules may differ.</p></div>
   </section>
  </main><footer className="public-footer"><b>udyog<span>.</span> SAARTHI</b><span>Inclusive employment starts with accessible information.</span></footer>
 </div>;
}
