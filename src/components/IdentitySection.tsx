import { PROFILE } from '../data/portfolio';
import { MaskedReveal, ScrollHighlightLine, SectionRule } from './MotionPrimitives';

export function IdentitySection() {
  const specs = [
    { label: 'Degree', value: 'B.Tech. AI & Data Science' },
    { label: 'Standing', value: '2nd Year · 4th Semester' },
    { label: 'Engineering Focus', value: 'Backend & System Design' },
    { label: 'Based In', value: 'Jaipur, Rajasthan, India' },
  ];

  return (
    <section
      id="identity"
      className="relative scroll-mt-24 py-20 sm:scroll-mt-28 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-[240px_1fr] lg:gap-16">
          {/* Sticky left chapter label */}
          <div className="lg:sticky lg:top-28 lg:self-start">
            <MaskedReveal>
              <p className="font-mono text-xs tracking-[0.2em] text-amber-400 uppercase">
                02 // Who I Am
              </p>
              <h2 className="font-display mt-3 text-3xl font-bold text-[#F5F2EB] sm:text-4xl">
                Identity &amp;{' '}
                <span className="font-serif-editorial text-amber-300">Direction</span>
              </h2>
            </MaskedReveal>
            <p className="mt-4 hidden font-mono text-xs leading-relaxed text-[#8A857C] lg:block">
              Scroll to illuminate the full narrative.
            </p>
          </div>

          {/* Right: Scroll-linked progressive narrative (no cards) */}
          <div className="min-w-0 space-y-8">
            {PROFILE.narrativeChunks.map((chunk, index) => (
              <ScrollHighlightLine
                key={index}
                text={chunk}
                index={index}
                total={PROFILE.narrativeChunks.length}
              />
            ))}
          </div>
        </div>

        {/* Open 4-Column Hairline Spec Strip (Zero Boxes / Cards) */}
        <div className="mt-16 sm:mt-20">
          <SectionRule />
          <dl className="grid divide-y divide-white/10 border-b border-white/10 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
            {specs.map((item) => (
              <div key={item.label} className="py-6 sm:px-6 first:sm:pl-0 last:sm:pr-0">
                <dt className="font-mono text-[11px] tracking-[0.18em] text-[#8A857C] uppercase">
                  {item.label}
                </dt>
                <dd className="font-display mt-2 text-lg font-semibold text-[#F5F2EB]">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
