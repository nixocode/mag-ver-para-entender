import { useState } from 'react';

/** Copies a context-rich Socratic prompt to the clipboard (§10.1). Falls back to showing the text. */
export default function AIPromptButton({ getPrompt, prompt = '', label = 'Pregúntale a tu IA' }: { getPrompt?: () => string; prompt?: string; label?: string }) {
  const [estado, setEstado] = useState<'idle' | 'ok' | 'manual'>('idle');
  const [texto, setTexto] = useState('');
  const copy = async () => {
    const t = getPrompt ? getPrompt() : prompt; setTexto(t);
    try { await navigator.clipboard.writeText(t); setEstado('ok'); } catch { setEstado('manual'); }
  };
  return (
    <div className="ai-prompt">
      <button type="button" className="btn btn--ghost" onClick={copy}><span aria-hidden="true">🤖</span> {label}</button>
      <span aria-live="polite" className="ai-prompt__fb ui">{estado === 'ok' ? 'Copiado. Pégalo en tu IA y escribe tu intento.' : ''}</span>
      {estado === 'manual' && <textarea className="ai-prompt__text" readOnly rows={8} value={texto} aria-label="Prompt para copiar" onFocus={(e) => e.currentTarget.select()} />}
      <p className="ai-prompt__note ui">La IA puede equivocarse; contrasta con la resolución y con el profesor.</p>
    </div>
  );
}
