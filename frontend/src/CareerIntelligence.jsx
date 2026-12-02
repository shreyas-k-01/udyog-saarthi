import React, { useState } from 'react';
import { api } from './lib/api';
import { BrainCircuit, BriefcaseBusiness, CheckCircle2, ChevronRight, Clock3, GraduationCap, RefreshCw, Sparkles, Target } from 'lucide-react';
import './careerIntelligence.css';

export default function CareerIntelligence({ onEditProfile }) {
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function analyse() {
    setBusy(true);
    setError('');
    try {
      // Backend loads the latest saved profile from the authenticated account.
      const data = await api('/ai/career-intelligence', {
        method: 'POST',
        body: JSON.stringify({ refresh: true })
      });
      setResult(data);
    } catch (err) {
      setError(err.message || 'Could not generate career guidance.');
    } finally {
      setBusy(false);
    }
  }

  const profile = result?.profileSnapshot;

  return (
    <div className="career-intelligence">
      <section className="career-ai-hero">
        <div className="career-ai-copy">
          <span className="career-ai-eyebrow"><Sparkles size={13} /> PERSONAL CAREER COACH</span>
          <h2>Discover career paths that fit <i>your profile.</i></h2>
          <p>Career Intelligence reads your latest saved education, skills, experience, interests and preferred location. It builds career options, skill gaps and a practical learning roadmap from that information.</p>
          <button className="career-ai-button" onClick={analyse} disabled={busy}>
            {busy ? <><RefreshCw className="career-spin" size={16}/> Analysing your profile…</> : <><BrainCircuit size={17}/> Analyse my career profile</>}
          </button>
          <small>Save changes in My Profile before generating a fresh assessment.</small>
        </div>
        <div className="career-ai-visual"><div><Target size={38}/></div><span>Skills</span><span>Interests</span><span>Career fit</span></div>
      </section>

      {error && <div className="career-error" role="alert">{error}</div>}

      {!result && !busy && !error && (
        <section className="career-empty panel">
          <div className="career-empty-icon"><GraduationCap size={25}/></div>
          <h3>Your career assessment starts with your profile</h3>
          <p>Update your education, skills and career interests in My Profile, then select Analyse my career profile. You will receive personalised career paths, skill gaps, project ideas and a learning plan.</p>
        </section>
      )}

      {result && (
        <>
          <section className="career-profile-strip panel">
            <div><span className="eyebrow">PROFILE USED FOR THIS ANALYSIS</span><h3>Your latest saved profile</h3></div>
            <div className="career-profile-chips">
              <span><GraduationCap size={14}/> {profile?.education || 'Education not provided'}</span>
              <span><Target size={14}/> {(profile?.skills || []).length} skills</span>
              <span><BriefcaseBusiness size={14}/> {profile?.experience || 'Experience not provided'}</span>
              <span><Clock3 size={14}/> {result.analysedAt ? new Date(result.analysedAt).toLocaleString() : 'Just now'}</span>
            </div>
            {(profile?.skills || []).length > 0 && <div className="career-skill-tags">{profile.skills.map(skill => <span key={skill}>{skill}</span>)}</div>}
            {(profile?.interests || []).length > 0 && <p className="career-interest-line"><b>Interests:</b> {profile.interests.join(', ')}</p>}
            {profile?.preferredLocation && <p className="career-interest-line"><b>Preferred location:</b> {profile.preferredLocation}</p>}
          </section>

          <section className="career-summary panel">
            <div className="career-section-heading"><div><span className="eyebrow">YOUR CAREER DIRECTION</span><h3>What your profile suggests</h3></div><span className="career-powered"><Sparkles size={13}/> {result.poweredBy}</span></div>
            <p>{result.overallSummary}</p>
            <div className="career-focus"><Target size={19}/><div><b>Recommended starting point</b><span>{result.recommendedFocus}</span></div></div>
          </section>

          <div className="career-path-heading"><span className="eyebrow">CAREER OPTIONS</span><h3>Paths worth exploring</h3><p>These are AI-generated guidance suggestions, not guaranteed job matches.</p></div>
          <div className="career-path-grid">
            {(result.careerPaths || []).map((path, index) => (
              <article className="career-path-card" key={path.title || index}>
                <div className="career-path-top"><span className="career-path-number">0{index + 1}</span><span className={'career-fit ' + String(path.fitLevel || 'Possible').toLowerCase()}>{path.fitLevel || 'Explore'}</span></div>
                <h3>{path.title}</h3>
                <p className="career-why">{path.whyItFits}</p>
                <div className="career-mini-section"><b>Skills you already have</b><div className="career-skill-tags">{(path.existingSkills || []).map(skill => <span key={skill}>{skill}</span>)}{!(path.existingSkills || []).length && <small>Build from the skills in your profile.</small>}</div></div>
                <div className="career-mini-section"><b>Skills to develop</b><div className="career-skill-tags gap-tags">{(path.skillGaps || []).map(skill => <span key={skill}>{skill}</span>)}{!(path.skillGaps || []).length && <small>No major gaps identified by this assessment.</small>}</div></div>
                <div className="career-mini-section"><b>Entry-level roles to search</b><p>{(path.entryRoles || []).join(' · ') || 'Explore internships and associate-level roles in this area.'}</p></div>
                <div className="career-mini-section"><b>Starter project ideas</b><ul>{(path.starterProjects || []).map((project, i) => <li key={i}>{project}</li>)}</ul></div>
                <div className="career-roadmap"><b>Your learning roadmap</b>
                  {(path.roadmap || []).map((phase, i) => <div className="career-roadmap-step" key={i}><span>{i + 1}</span><div><b>{phase.phase} <small>{phase.duration}</small></b><ul>{(phase.actions || []).map((action, j) => <li key={j}>{action}</li>)}</ul></div></div>)}
                </div>
              </article>
            ))}
          </div>

          <div className="career-bottom-grid">
            <section className="panel"><span className="eyebrow">START THIS FORTNIGHT</span><h3>Immediate next steps</h3><ol>{(result.immediateNextSteps || []).map((step, i) => <li key={i}>{step}</li>)}</ol></section>
            <section className="panel"><span className="eyebrow">MAKE YOUR PROFILE STRONGER</span><h3>Information to add</h3><ul>{(result.profileImprovements || []).map((item, i) => <li key={i}>{item}</li>)}</ul><button className="secondary-btn" onClick={onEditProfile}>Update my profile <ChevronRight size={14}/></button></section>
          </div>
          <p className="career-disclaimer"><CheckCircle2 size={14}/> AI-generated career guidance based on the profile shown above. Review recommendations and verify course or job requirements before making decisions. This is not a hiring decision.</p>
          <button className="secondary-btn career-refresh" onClick={analyse} disabled={busy}><RefreshCw size={14}/> Refresh analysis using latest profile</button>
        </>
      )}
    </div>
  );
}
