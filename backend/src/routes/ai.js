import { Router } from 'express';
import { protect, allow } from '../middleware/auth.js';

const router = Router();

router.post('/career-intelligence', protect, allow('candidate'), async (req, res) => {
  // protect() loads the signed-in user's current database record on every request.
  const user = req.user;
  const profile = {
    education: String(user.education || '').trim(),
    experience: String(user.experience || '').trim(),
    skills: Array.isArray(user.skills) ? user.skills.filter(Boolean).slice(0, 40) : [],
    interests: Array.isArray(user.interests) ? user.interests.filter(Boolean).slice(0, 25) : [],
    preferredLocation: String(user.location || '').trim()
  };

  if (!profile.education && !profile.experience && !profile.skills.length && !profile.interests.length) {
    return res.status(400).json({ message: 'Your career profile is mostly empty. Add your education, skills or career interests, save your profile, and try again.' });
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ message: 'Career Intelligence AI is not configured. Add GROQ_API_KEY to backend/.env and restart the backend.' });
  }

  const model = process.env.GROQ_MODEL || 'openai/gpt-oss-20b';

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + apiKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model,
        temperature: 0.25,
        max_tokens: 3500,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content: 'You are the Career Intelligence coach inside Udyog Saarthi, an inclusive employment platform in India. Create specific, realistic career guidance from the candidate profile, not generic motivational advice. Use only facts supplied. Do not invent qualifications, work experience, skills or achievements. Clearly distinguish existing skills from skills to learn. Do not infer career ability or limitations from disability, medical information, age, gender, caste, religion or other sensitive traits. Do not request or use disability/UDID data. Recommend 3 to 4 realistic entry-level career paths where possible. Explain why each fits the actual education, skills and interests. If evidence is limited, say so. For each career path provide title, fitLevel (Strong/Possible/Exploratory), whyItFits, existingSkills, skillGaps, roadmap (3 to 4 ordered phases with phase, duration and 2 to 4 actions), starterProjects (1 to 2 practical projects), and entryRoles (realistic entry-level job titles). Also provide overallSummary, recommendedFocus, immediateNextSteps (3 to 5 concrete actions for the next two weeks), and profileImprovements. quality must be grounded, not a hiring prediction. Return valid JSON only using this shape: {"overallSummary":"string","recommendedFocus":"string","careerPaths":[{"title":"string","fitLevel":"Strong","whyItFits":"string","existingSkills":["string"],"skillGaps":["string"],"roadmap":[{"phase":"string","duration":"string","actions":["string"]}],"starterProjects":["string"],"entryRoles":["string"]}],"immediateNextSteps":["string"],"profileImprovements":["string"]}'
          },
          {
            role: 'user',
            content: 'Analyse this candidate latest saved career profile. Use only these facts and do not assume missing information:\n' + JSON.stringify(profile, null, 2)
          }
        ]
      })
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      console.error('[Career Intelligence] Groq API error:', data.error?.message || response.statusText);
      return res.status(response.status === 429 ? 429 : 502).json({ message: data.error?.message || 'Groq could not generate career guidance. Please try again.' });
    }

    const content = data.choices?.[0]?.message?.content;
    if (!content) return res.status(502).json({ message: 'Groq returned an empty career analysis.' });

    let result;
    try {
      result = JSON.parse(content);
    } catch {
      return res.status(502).json({ message: 'Groq returned invalid JSON. Please try again.' });
    }

    if (typeof result.overallSummary !== 'string' || typeof result.recommendedFocus !== 'string' || !Array.isArray(result.careerPaths) || !Array.isArray(result.immediateNextSteps) || !Array.isArray(result.profileImprovements)) {
      return res.status(502).json({ message: 'Groq returned an unexpected career analysis format. Please try again.' });
    }

    return res.json({
      ...result,
      profileSnapshot: profile,
      analysedAt: new Date().toISOString(),
      poweredBy: 'Groq',
      model
    });
  } catch (error) {
    console.error('[Career Intelligence] Error:', error.message);
    return res.status(502).json({ message: error.message || 'Career analysis failed.' });
  }
});

// Existing job-specific guidance now uses Groq too.
router.post('/career-guidance', protect, allow('candidate'), async (req, res) => {
  const { jobTitle = '', description = '' } = req.body || {};
  const skills = Array.isArray(req.user.skills) ? req.user.skills : [];
  const apiKey = process.env.GROQ_API_KEY;

  if (apiKey) {
    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + apiKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: process.env.GROQ_MODEL || 'openai/gpt-oss-20b',
          temperature: 0.3,
          messages: [
            { role: 'system', content: 'You are an inclusive career coach. Give practical, supportive skill-gap guidance. Do not make hiring decisions or infer ability from disability. Do not invent candidate skills.' },
            { role: 'user', content: 'Candidate education: ' + (req.user.education || 'not provided') + '. Experience: ' + (req.user.experience || 'not provided') + '. Skills: ' + (skills.join(', ') || 'not provided') + '. Interests: ' + ((req.user.interests || []).join(', ') || 'not provided') + '. Target role: ' + jobTitle + '. Job description: ' + String(description).slice(0, 6000) + '. Give existing relevant skills, skills to learn, and a 3-step learning plan.' }
          ]
        })
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok && data.choices?.[0]?.message?.content) {
        return res.json({ guidance: data.choices[0].message.content, poweredBy: 'Groq' });
      }
      console.error('[Career guidance] Groq error:', data.error?.message || response.statusText);
    } catch (error) {
      console.error('[Career guidance] Groq request failed:', error.message);
    }
  }

  const text = String(description).toLowerCase();
  const dictionary = ['excel', 'sql', 'python', 'communication', 'customer service', 'javascript', 'react', 'testing', 'documentation', 'data entry', 'problem solving'];
  const missing = dictionary.filter(skill => text.includes(skill) && !skills.some(item => String(item).toLowerCase().includes(skill)));
  return res.json({
    poweredBy: 'Rule-based fallback',
    guidance: 'Based on your profile (' + (skills.join(', ') || 'no skills added yet') + '), review these skills for ' + (jobTitle || 'your target role') + ': ' + (missing.slice(0, 5).join(', ') || 'compare the role requirements with your current skills') + '. Build one small practical example for each skill and update your profile as you progress.'
  });
});

export default router;
