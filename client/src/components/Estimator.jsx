import { useEffect, useState } from 'react';
import { api } from '../api.js';
import QuestionField from './QuestionField.jsx';

export default function Estimator() {
  const [config, setConfig] = useState(null); const [answers, setAnswers] = useState({}); const [contact, setContact] = useState({ name: '', phone: '', email: '' }); const [step, setStep] = useState(0); const [errors, setErrors] = useState({}); const [result, setResult] = useState(null); const [busy, setBusy] = useState(false); const [message, setMessage] = useState('');
  useEffect(() => { api.config().then(setConfig).catch(() => setMessage('We cannot load the estimator right now. Please try again later.')); }, []);
  if (message && !config) return <main className="card"><p className="error">{message}</p></main>;
  if (!config) return <main className="card">Loading estimator…</main>;
  const questions = config.questions; const onAnswer = (key, value) => setAnswers(current => ({ ...current, [key]: value }));
  function continueWizard() {
    const question = questions[step]; const value = answers[question.key]; let error = '';
    if (question.required && (value === undefined || value === '')) error = 'Please choose an answer before continuing.';
    if (question.type === 'number' && value !== '' && value !== undefined && (Number(value) < question.min || Number(value) > question.max)) error = `Enter a number between ${question.min} and ${question.max}.`;
    if (error) return setErrors(current => ({ ...current, [question.key]: error }));
    setErrors(current => ({ ...current, [question.key]: undefined })); setStep(step + 1);
  }
  async function submit() { setBusy(true); setMessage(''); try { setResult(await api.estimate({ ...contact, answers })); } catch (error) { setErrors(error.body?.fields || {}); setMessage(error.message); } finally { setBusy(false); } }
  if (result) return <main className="card result"><p className="eyebrow">Your estimated investment</p><h1>{new Intl.NumberFormat('en-US', { style: 'currency', currency: result.currency, maximumFractionDigits: 0 }).format(result.estimate_low)} - {new Intl.NumberFormat('en-US', { style: 'currency', currency: result.currency, maximumFractionDigits: 0 }).format(result.estimate_high)}</h1><p>Thanks - a Northline specialist will follow up to refine your estimate.</p><button onClick={() => { setResult(null); setStep(0); setAnswers({}); }}>Start another estimate</button></main>;
  const contactStep = step === questions.length;
  return <main className="card"><p className="eyebrow">{config.business.name}</p><h1>{contactStep ? 'Where should we send your estimate?' : 'Build your roof estimate'}</h1><p className="muted">Step {Math.min(step + 1, questions.length + 1)} of {questions.length + 1}</p><div className="progress" aria-label="Estimator progress"><span style={{ width: `${((step + 1) / (questions.length + 1)) * 100}%` }} /></div>
    {!contactStep ? <QuestionField question={questions[step]} value={answers[questions[step].key]} error={errors[questions[step].key]} onChange={onAnswer} /> : <div className="contact">{['name', 'phone', 'email'].map(key => <label key={key}>{key[0].toUpperCase() + key.slice(1)}<input type={key === 'email' ? 'email' : 'text'} value={contact[key]} onChange={event => setContact({ ...contact, [key]: event.target.value })} />{errors[key] && <small className="error">{errors[key]}</small>}</label>)}</div>}
    {message && <p className="error">{message}</p>}<div className="actions">{step > 0 && <button className="secondary" onClick={() => setStep(step - 1)}>Back</button>}<button disabled={busy} onClick={() => contactStep ? submit() : continueWizard()}>{busy ? 'Calculating…' : contactStep ? 'Get my estimate' : 'Continue'}</button></div>
  </main>;
}
