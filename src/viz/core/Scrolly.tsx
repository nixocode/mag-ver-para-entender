import { useEffect, useRef, useState, type ComponentType } from 'react';
import { mathHtml } from '@/lib/math';

/** Scroll-driven states (§5.4, §11.3): as each step enters the viewport the explorable switches to that step's state. */
export type ScrollyStep<S> = { state: Partial<S>; text: string };
export default function Scrolly<S>({ steps, Viz }: { steps: ScrollyStep<S>[]; Viz: ComponentType<{ controlled?: Partial<S>; compact?: boolean }> }) {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      for (const en of entries) if (en.isIntersecting) setActive(Number((en.target as HTMLElement).dataset.i));
    }, { rootMargin: '-45% 0px -45% 0px' });
    refs.current.forEach((r) => r && io.observe(r));
    return () => io.disconnect();
  }, []);
  return (
    <div className="scrolly">
      <div className="scrolly__canvas"><Viz controlled={steps[active].state} compact /></div>
      <div className="scrolly__steps">
        {steps.map((s, i) => (
          <div key={i} data-i={i} ref={(el) => { refs.current[i] = el; }} className={`scrolly__step ${i === active ? 'is-active' : ''}`}>
            <p dangerouslySetInnerHTML={{ __html: mathHtml(s.text) }} />
          </div>
        ))}
      </div>
    </div>
  );
}
