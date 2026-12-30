import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Check, Copy, FileText, Mail, Minus, Plus, Send } from 'lucide-react';
import { type FormEvent, useEffect, useId, useRef, useState } from 'react';
import { PROFILE } from '../data/portfolio';
import { GitHubIcon, LeetCodeIcon, LinkedInIcon } from './BrandIcons';
import { DrawnBlock } from './CursorSwarm';
import { MagneticButton, SectionRule } from './MotionPrimitives';

function legacyCopy(text: string): boolean {
  const previousFocus = document.activeElement as HTMLElement | null;
  const field = document.createElement('textarea');
  field.value = text;
  field.setAttribute('readonly', '');
  field.style.cssText = 'position:fixed;inset-block-start:0;opacity:0';
  document.body.append(field);
  field.select();
  try {
    return document.execCommand('copy');
  } finally {
    field.remove();
    previousFocus?.focus({ preventScroll: true });
  }
}

async function copySafe(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return legacyCopy(text);
  }
}

export function ContactSection() {
  const prefersReduced = useReducedMotion();
  const baseId = useId();

  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [liveStatus, setLiveStatus] = useState('');
  const lastAnnouncement = useRef('');
  const copyTimer = useRef<number | undefined>(undefined);

  // Progressive disclosure for message composer
  const [composerOpen, setComposerOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [touched, setTouched] = useState({ name: false, email: false, message: false });
  const [errors, setErrors] = useState<{ name?: string; email?: string; message?: string }>({});
  const [draftCopied, setDraftCopied] = useState(false);

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const msgRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    return () => {
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
    };
  }, []);

  const announce = (text: string) => {
    let next = text;
    if (next === lastAnnouncement.current) next += '\u00A0';
    lastAnnouncement.current = next;
    setLiveStatus('');
    window.requestAnimationFrame(() => setLiveStatus(next));
  };

  const handleCopyEmail = async () => {
    if (copyTimer.current) window.clearTimeout(copyTimer.current);
    const ok = await copySafe(PROFILE.email);
    setCopyState(ok ? 'copied' : 'failed');
    announce(ok ? 'Email copied' : 'Copy failed');
    copyTimer.current = window.setTimeout(() => {
      setCopyState('idle');
      setLiveStatus('');
    }, 2200);
  };

  const validateField = (field: 'name' | 'email' | 'message', val: string) => {
    const trimmed = val.trim();
    if (field === 'name') {
      return trimmed ? undefined : 'Enter your name.';
    }
    if (field === 'email') {
      if (!trimmed) return 'Enter your email address.';
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)
        ? undefined
        : 'Enter a valid email address.';
    }
    return trimmed.length >= 6 ? undefined : 'Include at least 6 characters.';
  };

  const validateAll = () => {
    const next = {
      name: validateField('name', name),
      email: validateField('email', email),
      message: validateField('message', message),
    };
    setErrors(next);
    setTouched({ name: true, email: true, message: true });

    if (next.name) {
      nameRef.current?.focus();
      return false;
    }
    if (next.email) {
      emailRef.current?.focus();
      return false;
    }
    if (next.message) {
      msgRef.current?.focus();
      return false;
    }
    return true;
  };

  const handleMailSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!validateAll()) return;
    const subject = encodeURIComponent(`Portfolio inquiry from ${name.trim()}`);
    const body = encodeURIComponent(
      `Hi Aarjav,\n\n${message.trim()}\n\n— ${name.trim()} (${email.trim()})`,
    );
    window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;
    announce('Opening email client');
  };

  const handleCopyDraft = async () => {
    if (!validateAll()) return;
    const payload = `To: ${PROFILE.email}\nFrom: ${name.trim()} <${email.trim()}>\n\n${message.trim()}`;
    const ok = await copySafe(payload);
    setDraftCopied(ok);
    announce(ok ? 'Message draft copied' : 'Copy failed');
    if (ok) window.setTimeout(() => setDraftCopied(false), 2400);
  };

  const directoryLinks = [
    {
      label: 'Email',
      handle: PROFILE.email,
      href: `mailto:${PROFILE.email}`,
      note: 'Direct inbox',
      icon: <Mail className="h-4 w-4 text-amber-400" aria-hidden="true" />,
      external: false,
    },
    {
      label: 'LinkedIn',
      handle: 'linkedin.com/in/aarjavpatriya',
      href: PROFILE.linkedinUrl,
      note: 'Experience & network',
      icon: <LinkedInIcon className="h-4 w-4 text-[#F5F2EB]" />,
      external: true,
    },
    {
      label: 'GitHub',
      handle: `github.com/${PROFILE.handle}`,
      href: PROFILE.githubUrl,
      note: 'Repositories & source',
      icon: <GitHubIcon className="h-4 w-4 text-[#F5F2EB]" />,
      external: true,
    },
    {
      label: 'LeetCode',
      handle: `leetcode.com/u/${PROFILE.handle}`,
      href: PROFILE.leetcodeUrl,
      note: 'C++ & Python DSA',
      icon: <LeetCodeIcon className="h-4 w-4" />,
      external: true,
    },
    {
      label: 'Resume',
      handle: 'Aarjav Patriya · PDF',
      href: PROFILE.resumeUrl,
      note: 'Open in browser',
      icon: <FileText className="h-4 w-4 text-amber-400" aria-hidden="true" />,
      external: true,
    },
  ];

  return (
    <section
      id="contact"
      className="relative scroll-mt-24 py-24 sm:scroll-mt-28 sm:py-32"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <DrawnBlock
          id="contact-heading"
          sectionId="contact"
          builder="arch"
          actionLabel="drafting footer"
        >
          <p className="font-mono text-xs tracking-[0.2em] text-amber-400 uppercase">
            06 // Contact
          </p>
          <h2 className="font-display mt-3 max-w-3xl text-3xl font-bold text-[#F5F2EB] sm:text-5xl">
            Let&apos;s talk about{' '}
            <span className="font-serif-editorial text-amber-300">
              backend systems
            </span>{' '}
            &amp; new builds.
          </h2>
        </DrawnBlock>

        {/* Oversized Magnetic Email Copy Stage (No Cards) */}
        <DrawnBlock
          id="contact-email"
          sectionId="contact"
          builder="sys"
          actionLabel="placing email"
          className="mt-12"
        >
          <div className="border-y border-white/10 py-8 sm:py-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="min-w-0">
              <p className="font-mono text-xs tracking-wider text-[#8A857C] uppercase">
                Primary Email
              </p>
              <a
                href={`mailto:${PROFILE.email}`}
                className="mt-2 inline-block break-all font-display text-2xl font-bold text-[#F5F2EB] transition-colors hover:text-amber-300 sm:text-4xl"
              >
                {PROFILE.email}
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-5">
              <MagneticButton
                onClick={handleCopyEmail}
                aria-label={`Copy email address ${PROFILE.email}`}
                className="inline-flex min-h-[44px] items-center gap-2 border-b border-amber-400 pb-1 font-mono text-xs font-medium tracking-wider text-amber-300 uppercase transition-colors hover:text-amber-200"
              >
                {copyState === 'copied' ? (
                  <Check className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Copy className="h-4 w-4" aria-hidden="true" />
                )}
                <span>
                  {copyState === 'copied'
                    ? 'Copied to Clipboard'
                    : copyState === 'failed'
                      ? 'Copy Failed'
                      : 'Copy Address'}
                </span>
              </MagneticButton>

              <button
                type="button"
                aria-expanded={composerOpen}
                aria-controls={`${baseId}-composer`}
                onClick={() => {
                  setComposerOpen((prev) => !prev);
                }}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 border-b border-white/25 pb-1 font-mono text-xs font-medium tracking-wider text-[#F5F2EB] uppercase transition-colors hover:border-amber-400 hover:text-amber-300"
              >
                {composerOpen ? (
                  <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{composerOpen ? 'Hide Note Form' : 'Write a Quick Note'}</span>
              </button>

              <span role="status" className="visually-hidden">
                {liveStatus}
              </span>
            </div>
          </div>

          {/* Progressive Inline Note Form (Borderless Underline Inputs) */}
          <AnimatePresence initial={false}>
            {composerOpen && (
              <motion.div
                id={`${baseId}-composer`}
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <form
                  onSubmit={handleMailSubmit}
                  noValidate
                  className="mt-8 grid gap-6 border-t border-white/10 pt-8 md:grid-cols-2"
                >
                  <div>
                    <label
                      htmlFor={`${baseId}-name`}
                      className="block font-mono text-xs tracking-wider text-[#B8B3A8] uppercase"
                    >
                      Your Name <span className="text-amber-400">*</span>
                    </label>
                    <input
                      ref={nameRef}
                      id={`${baseId}-name`}
                      type="text"
                      name="name"
                      autoComplete="name"
                      required
                      value={name}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? `${baseId}-name-err` : undefined}
                      onChange={(e) => {
                        const v = e.target.value;
                        setName(v);
                        if (errors.name) setErrors((p) => ({ ...p, name: validateField('name', v) }));
                      }}
                      onBlur={() => {
                        setTouched((p) => ({ ...p, name: true }));
                        setErrors((p) => ({ ...p, name: validateField('name', name) }));
                      }}
                      placeholder="Ada Lovelace"
                      className="mt-2 w-full border-b border-white/20 bg-transparent py-2.5 text-base text-[#F5F2EB] placeholder:text-[#8A857C]/70 transition-colors focus:border-amber-400 focus:outline-none"
                    />
                    {touched.name && errors.name && (
                      <p id={`${baseId}-name-err`} className="mt-1.5 font-mono text-xs text-rose-400">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor={`${baseId}-email`}
                      className="block font-mono text-xs tracking-wider text-[#B8B3A8] uppercase"
                    >
                      Your Email <span className="text-amber-400">*</span>
                    </label>
                    <input
                      ref={emailRef}
                      id={`${baseId}-email`}
                      type="email"
                      name="email"
                      autoComplete="email"
                      required
                      value={email}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? `${baseId}-email-err` : undefined}
                      onChange={(e) => {
                        const v = e.target.value;
                        setEmail(v);
                        if (errors.email) setErrors((p) => ({ ...p, email: validateField('email', v) }));
                      }}
                      onBlur={() => {
                        setTouched((p) => ({ ...p, email: true }));
                        setErrors((p) => ({ ...p, email: validateField('email', email) }));
                      }}
                      placeholder="ada@analyticalengine.dev"
                      className="mt-2 w-full border-b border-white/20 bg-transparent py-2.5 text-base text-[#F5F2EB] placeholder:text-[#8A857C]/70 transition-colors focus:border-amber-400 focus:outline-none"
                    />
                    {touched.email && errors.email && (
                      <p id={`${baseId}-email-err`} className="mt-1.5 font-mono text-xs text-rose-400">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div className="md:col-span-2">
                    <label
                      htmlFor={`${baseId}-message`}
                      className="block font-mono text-xs tracking-wider text-[#B8B3A8] uppercase"
                    >
                      Message <span className="text-amber-400">*</span>
                    </label>
                    <textarea
                      ref={msgRef}
                      id={`${baseId}-message`}
                      name="message"
                      rows={3}
                      required
                      value={message}
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={
                        errors.message ? `${baseId}-msg-err` : `${baseId}-msg-hint`
                      }
                      onChange={(e) => {
                        const v = e.target.value;
                        setMessage(v);
                        if (errors.message) setErrors((p) => ({ ...p, message: validateField('message', v) }));
                      }}
                      onBlur={() => {
                        setTouched((p) => ({ ...p, message: true }));
                        setErrors((p) => ({ ...p, message: validateField('message', message) }));
                      }}
                      placeholder="Tell me about the backend system, internship role, or collaboration..."
                      className="mt-2 w-full resize-y border-b border-white/20 bg-transparent py-2.5 text-base text-[#F5F2EB] placeholder:text-[#8A857C]/70 transition-colors focus:border-amber-400 focus:outline-none"
                    />
                    <p id={`${baseId}-msg-hint`} className="mt-1.5 font-mono text-xs text-[#8A857C]">
                      Opens in your mail client pre-addressed to {PROFILE.email}.
                    </p>
                    {touched.message && errors.message && (
                      <p id={`${baseId}-msg-err`} className="mt-1 font-mono text-xs text-rose-400">
                        {errors.message}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-6 md:col-span-2">
                    <MagneticButton
                      type="submit"
                      className="inline-flex min-h-[44px] items-center gap-2 bg-amber-400 px-6 py-2.5 font-mono text-xs font-semibold tracking-wider text-[#09090B] uppercase transition-colors hover:bg-amber-300"
                    >
                      <Send className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Open in Mail App</span>
                    </MagneticButton>

                    <MagneticButton
                      type="button"
                      onClick={handleCopyDraft}
                      className="inline-flex min-h-[44px] items-center gap-2 border-b border-white/25 pb-1 font-mono text-xs tracking-wider text-[#F5F2EB] uppercase transition-colors hover:border-amber-400 hover:text-amber-300"
                    >
                      {draftCopied ? (
                        <Check className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>{draftCopied ? 'Draft Copied' : 'Copy Message Draft'}</span>
                    </MagneticButton>
                  </div>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        </DrawnBlock>

        {/* Hairline Social & Coding Directory Rows (No Cards) */}
        <DrawnBlock
          id="contact-directory"
          sectionId="contact"
          builder="api"
          actionLabel="linking profiles"
          className="mt-12"
        >
          <SectionRule />
          <ul className="divide-y divide-white/10 border-b border-white/10">
            {directoryLinks.map((item, idx) => (
              <motion.li
                key={item.label}
                initial={{ opacity: 0, x: prefersReduced ? 0 : -12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.35, delay: prefersReduced ? 0 : idx * 0.05 }}
              >
                <a
                  href={item.href}
                  target={item.external ? '_blank' : undefined}
                  rel={item.external ? 'noopener noreferrer' : undefined}
                  className="group grid min-h-[64px] cursor-pointer grid-cols-[auto_1fr_auto] items-center gap-4 py-4 transition-colors hover:bg-amber-400/[0.04] sm:grid-cols-[160px_1fr_180px_auto] sm:px-3"
                >
                  <span className="flex items-center gap-3 font-display text-lg font-semibold text-[#F5F2EB] group-hover:text-amber-300">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>

                  <span className="truncate font-mono text-xs text-[#B8B3A8] sm:text-sm">
                    {item.handle}
                  </span>

                  <span className="hidden font-mono text-xs text-[#8A857C] sm:inline">
                    {item.note}
                  </span>

                  <ArrowUpRight
                    className="h-4 w-4 text-[#8A857C] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-amber-300"
                    aria-hidden="true"
                  />
                </a>
              </motion.li>
            ))}
          </ul>
        </DrawnBlock>
      </div>
    </section>
  );
}
