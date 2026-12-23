'use client';

import { useEffect, useRef, useState, type FormEvent, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, LazyMotion, MotionConfig, domAnimation, useReducedMotion } from 'motion/react';
import * as m from 'motion/react-m';
import { useLanguage } from './language';
import './context-chat.css';

type ChatContext = { type: 'team' | 'circuit'; id: string };
type Turn = { id: number; question: string; answer?: string; error?: string };

const ease = [0.22, 1, 0.36, 1] as const;

export function ContextChat({ context, name, accent }: { context: ChatContext; name: string; accent: string }) {
  const { locale, t } = useLanguage();
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [turns, setTurns] = useState<Turn[]>([]);
  const [pending, setPending] = useState(false);
  const request = useRef<AbortController | null>(null);
  const nextId = useRef(0);
  const launcher = useRef<HTMLButtonElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const messages = useRef<HTMLDivElement>(null);
  const restoreFocus = useRef(false);
  const reduced = useReducedMotion();
  const title = 'Ask Grid';
  const panelId = `f1-chat-${context.id}`;

  useEffect(() => {
    setMounted(true);
    return () => {
      request.current?.abort();
      request.current = null;
    };
  }, []);

  useEffect(() => {
    if (open) close.current?.focus({ preventScroll: true });
    else if (restoreFocus.current) {
      restoreFocus.current = false;
      launcher.current?.focus({ preventScroll: true });
    }
  }, [open]);

  useEffect(() => {
    if (open && messages.current) {
      const box = messages.current;
      const lastTurn = box.querySelector<HTMLElement>('.f1-chat-turn:last-child');
      const top = lastTurn && lastTurn.offsetHeight > box.clientHeight
        ? box.scrollTop + lastTurn.getBoundingClientRect().top - box.getBoundingClientRect().top - 12
        : box.scrollHeight;
      box.scrollTo({ top, behavior: reduced ? 'instant' : 'smooth' });
    }
  }, [open, turns, pending, reduced]);

  function dismiss() {
    restoreFocus.current = true;
    setOpen(false);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = draft.trim();
    if (!question || request.current || [...question].length > 1000) return;

    const id = ++nextId.current;
    const controller = new AbortController();
    request.current = controller;
    setDraft('');
    setPending(true);
    setTurns(current => [...current, { id, question }]);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, context, language: locale }),
        signal: controller.signal,
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(locale === 'id' && typeof result.error === 'string' ? result.error : t('Jawaban sementara tidak tersedia.', 'The answer is temporarily unavailable. Please try again.'));
      if (typeof result.answer !== 'string' || !result.answer.trim()) throw new Error(t('Jawaban belum tersedia. Coba lagi.', 'No answer yet. Please try again.'));
      if (request.current === controller) {
        setTurns(current => current.map(turn => turn.id === id ? { ...turn, answer: result.answer } : turn));
      }
    } catch (error) {
      if (controller.signal.aborted || request.current !== controller) return;
      const message = error instanceof Error && error.name !== 'TypeError'
        ? error.message : t('Koneksi terputus. Coba lagi.', 'Connection interrupted. Please try again.');
      setTurns(current => current.map(turn => turn.id === id ? { ...turn, error: message } : turn));
      setDraft(current => current || question);
    } finally {
      if (request.current === controller) {
        request.current = null;
        setPending(false);
      }
    }
  }

  if (!mounted) return null;

  return createPortal(
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>
        <aside className="f1-context-chat" data-scope={context.id} data-kind={context.type} data-open={open} aria-label={title}
          style={{ '--chat-accent': accent } as CSSProperties}>
          <m.button ref={launcher} type="button" className="f1-chat-launcher"
            aria-label={t('Buka Ask Grid', 'Open Ask Grid')} aria-controls={panelId} aria-expanded={open} aria-hidden={open} tabIndex={open ? -1 : 0}
            initial={{ opacity: 0, y: reduced ? 0 : 6 }} animate={{ opacity: open ? 0 : 1, y: 0 }}
            whileHover={reduced ? undefined : { scale: 1.055 }} whileTap={reduced ? undefined : { scale: 0.96 }}
            transition={{ duration: reduced ? 0 : 0.22, ease }} onClick={() => setOpen(true)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l1.7-4.4A8.5 8.5 0 1 1 21 11.5Z"/><path d="M8 10h8M8 13.5h5"/>
            </svg><span className="sr-only">{title}</span>
          </m.button>
          <AnimatePresence>
            {open && (
              <m.section key={context.id} id={panelId} className="f1-chat-panel"
                aria-labelledby={`${panelId}-title`}
                initial={{ opacity: 0, y: reduced ? 0 : 16, scale: reduced ? 1 : 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: reduced ? 0 : 8, scale: reduced ? 1 : 0.985 }}
                transition={{ duration: reduced ? 0 : 0.38, ease }}
                onKeyDown={event => { if (event.key === 'Escape') dismiss(); }}>
                <header className="f1-chat-heading">
                  <h2 id={`${panelId}-title`}>{title}</h2>
                  <button ref={close} type="button" className="f1-chat-close" aria-label={t('Tutup percakapan', 'Close conversation')} onClick={dismiss}>−</button>
                </header>
                <div className="f1-chat-messages" ref={messages} role="log" aria-live="polite" aria-relevant="additions text">
                  {turns.length === 0 && <p className="f1-chat-welcome">{t(`Apa yang ingin kamu ketahui tentang ${name}?`, `What would you like to know about ${name}?`)}</p>}
                  {turns.map(turn => (
                    <div className="f1-chat-turn" key={turn.id}>
                      <m.p className="f1-chat-question" initial={{ opacity: 0, y: reduced ? 0 : 5 }}
                        animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : 0.24, ease }}>{turn.question}</m.p>
                      {turn.answer && <m.p className="f1-chat-answer" initial={{ opacity: 0, y: reduced ? 0 : 7 }}
                        animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : 0.34, ease }}>{turn.answer}</m.p>}
                      {turn.error && <p className="f1-chat-error" role="status">{turn.error}</p>}
                      {!turn.answer && !turn.error && <m.p className="f1-chat-pending" role="status"
                        animate={{ opacity: reduced ? 1 : [0.55, 1, 0.55] }}
                        transition={{ duration: reduced ? 0 : 1.4, repeat: reduced ? 0 : Infinity, ease: 'easeInOut' }}>{t('Mencari jawaban…', 'Finding an answer…')}</m.p>}
                    </div>
                  ))}
                </div>
                <form className="f1-chat-composer" onSubmit={submit}>
                  <div className="f1-chat-input">
                    <input aria-label={t('Tulis pertanyaan', 'Type a question')} placeholder={t('Tulis pertanyaan…', 'Type a question…')} value={draft}
                      onChange={event => setDraft(event.target.value)} maxLength={1000} autoComplete="off" />
                    <button className="f1-chat-send" type="submit" aria-label={t('Kirim pertanyaan', 'Send question')} disabled={!draft.trim() || pending}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="m22 2-7 20-4-9-9-4 20-7Z"/><path d="M22 2 11 13"/>
                      </svg>
                    </button>
                  </div>
                </form>
              </m.section>
            )}
          </AnimatePresence>
        </aside>
      </LazyMotion>
    </MotionConfig>,
    document.body,
  );
}
