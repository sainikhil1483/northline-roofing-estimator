export default function QuestionField({ question, value, error, onChange }) {
  return <fieldset className="question"><legend>{question.label}{question.unit && <small> ({question.unit})</small>}</legend>
    {question.type === 'number' ? <input type="number" min={question.min} max={question.max} value={value ?? ''} onChange={event => onChange(question.key, event.target.value)} /> : <div className="options">{question.options.map(option => <label key={option.value} className={value === option.value ? 'selected' : ''}><input type="radio" name={question.key} checked={value === option.value} onChange={() => onChange(question.key, option.value)} />{option.label}</label>)}</div>}
    {error && <p className="error">{error}</p>}
  </fieldset>;
}
