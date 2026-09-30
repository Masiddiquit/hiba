'use client';
import { useEffect, useRef, useState } from 'react';
import { giftFrame } from '@/lib/motion';

const chapters = [
  { label: '01 / A familiar face', title: 'An ordinary visit.', accent: 'An extraordinary feeling.', text: 'They could choose any store. They chose yours. Make that everyday decision feel a little more meaningful.' },
  { label: '02 / A little anticipation', title: 'More than a payment.', accent: 'A moment to look forward to.', text: 'A thoughtful reward turns a routine bill payment into a personal thank you. Something worth coming back for.' },
  { label: '03 / A reason to return', title: 'Small gift.', accent: 'Lasting connection.', text: 'That’s the idea behind Hiba: appreciation your customer can hold, and a relationship your store can grow.' },
];

export function GiftStory() {
  const root = useRef<HTMLElement>(null);
  const stageRef = useRef(0);
  const [stage, setStage] = useState(0);
  const [ready, setReady] = useState(false);
  const [reduced, setReduced] = useState(true);
  const [paused, setPaused] = useState(false);
  const animated = ready && !reduced;
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const shortScreen = window.matchMedia('(max-height: 350px)');
    const update = () => setReduced(preference.matches || shortScreen.matches);
    update(); setReady(true);
    preference.addEventListener('change', update);
    shortScreen.addEventListener('change', update);
    return () => {
      preference.removeEventListener('change', update);
      shortScreen.removeEventListener('change', update);
    };
  }, []);
  useEffect(() => {
    const element = root.current;
    if (!element || !animated || paused) return;
    let pending = 0;
    const render = () => {
      pending = 0;
      const box = element.getBoundingClientRect();
      const frame = giftFrame(-box.top / Math.max(1, element.offsetHeight - window.innerHeight));
      const properties = {
        '--gift-turn': `${frame.turn}deg`, '--gift-tilt': `${frame.tilt}deg`,
        '--lid-lift': `${-frame.lift}px`, '--lid-turn': `${frame.lidTurn}deg`,
        '--reward-rise': `${-frame.rewardRise}px`, '--reward-reveal': `${frame.reveal}`,
        '--story-progress': `${frame.progress}`, '--halo-turn': `${frame.progress * 160}deg`,
      };
      for (const [key, value] of Object.entries(properties)) element.style.setProperty(key, value);
      if (stageRef.current !== frame.stage) { stageRef.current = frame.stage; setStage(frame.stage); }
    };
    const schedule = () => { if (!pending) pending = window.requestAnimationFrame(render); };
    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.cancelAnimationFrame(pending);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [animated, paused]);
  return <section ref={root} id="gift-story" className="motion-story" data-enhanced={animated} data-paused={paused} aria-label="The Hiba gift story">
    <div className="story-pin">
      <div className="story-topline"><span>THE ART OF APPRECIATION</span><div className="story-controls"><a href="#how-it-works">Skip the story ↓</a>{animated && <button type="button" onClick={() => setPaused(value => !value)} aria-pressed={paused}>{paused ? 'Resume motion ▶' : 'Pause motion Ⅱ'}</button>}</div></div>
      <div className="story-layout">
        <div className="story-words">{chapters.map((chapter, index) => <div className="story-chapter" key={chapter.label} data-active={stage === index} aria-hidden={animated ? stage !== index : undefined}>
          <p className="eyebrow">{chapter.label}</p><h2>{chapter.title}<br /><em>{chapter.accent}</em></h2><p className="story-description">{chapter.text}</p>
        </div>)}</div>
        <div className="gift-stage" role="img" aria-label="A three-dimensional midnight-green gift box with a champagne ribbon opens to reveal a Hiba appreciation card as you scroll.">
          <span className="stage-word" aria-hidden="true">hiba.</span><div className="orbital orbital-one" /><div className="orbital orbital-two" /><div className="ground-shadow" />
          <div className="gift-perspective"><div className="gift-model">
            <div className="gift-reward"><span>hiba.</span><span className="reward-symbol">✳</span><strong>A little<br />thank you.</strong><small>WITH APPRECIATION</small></div>
            <div className="box-solid"><div className="box-face box-front"><span className="box-monogram">h.</span></div><div className="box-face box-back" /><div className="box-face box-right" /><div className="box-face box-left" /><div className="box-face box-bottom" /><div className="box-interior" /></div>
            <div className="box-lid"><div className="lid-face lid-front" /><div className="lid-face lid-back" /><div className="lid-face lid-right" /><div className="lid-face lid-left" /><div className="lid-top"><span className="ribbon-cross" /></div><div className="bow-loop bow-left" /><div className="bow-loop bow-right" /></div>
          </div></div>
          <div className="reward-spark spark-one" aria-hidden="true">✧</div><div className="reward-spark spark-two" aria-hidden="true">✧</div><div className="reward-spark spark-three" aria-hidden="true">✦</div>
          <span className="stage-caption">A VISUAL CONCEPT · NOT A LIVE REWARD</span>
        </div>
      </div>
      <div className="story-bottomline"><div className="chapter-track" aria-hidden="true">{chapters.map((chapter, index) => <span key={chapter.label} data-active={index === stage}>0{index + 1}</span>)}</div><span>{animated && !paused ? 'SCROLL TO UNWRAP ↓' : 'A LITTLE GRATITUDE GOES A LONG WAY'}</span><div className="story-progress" aria-hidden="true"><span /></div></div>
    </div>
  </section>;
}
