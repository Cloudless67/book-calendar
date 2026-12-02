import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import dayjs from 'dayjs';
import { useAtomValue } from 'jotai';
import { ArrowLeft, ArrowRight, Pause, Play, RotateCcw, X } from 'lucide-react';
import { isReadingsLoadedAtom, readingsAtom, userAtom } from '../store';
import { mockReadings } from '../mockData';
import { yearlyRecap } from '../lib/yearlyRecap';
import './yearlyRecap.css';

const number = value => value.toLocaleString('ko-KR');

export default function YearlyRecap() {
  const { year } = useParams();
  const location = useLocation();
  const user = useAtomValue(userAtom);
  const loaded = useAtomValue(isReadingsLoadedAtom);
  const readings = useAtomValue(readingsAtom);
  const recap = yearlyRecap(user ? readings.filter(r => r.user_id === user.id) : mockReadings, year, dayjs().format('YYYY-MM-DD'));
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const start = useRef(null);
  const stories = [
    ['표지', '나의 독서', '리캡', year],
    ['독서한 날', '책을 펼친 날', number(recap.days) + '일', '같은 날의 여러 기록은 하루로 모았어요.'],
    ['읽은 분량', '올해 넘긴 페이지', number(recap.pages) + '쪽', '한 번에 한 쪽씩, 여기까지 읽었어요.'],
    ...(recap.highlight ? [['올해의 책', '가장 오래 읽은 페이지 속에는', recap.highlight.title, number(recap.highlight.pages) + '쪽을 읽은 책']] : []),
    ['마지막 장', '끝까지 읽은 책', number(recap.completed) + '권', year + '년의 독서 기록을 마칩니다.'],
  ];
  const last = stories.length - 1;
  const current = Math.min(index, last);
  const [label, title, value, caption] = stories[current];
  const go = next => { setPlaying(false); setIndex(Math.max(0, Math.min(last, next))); };

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      setIndex(Math.min(current + 1, last));
      if (current + 1 >= last) setPlaying(false);
    }, 6500);
    return () => window.clearTimeout(timer);
  }, [playing, current, last]);

  useEffect(() => {
    const handleKey = event => {
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      setPlaying(false);
      setIndex(i => Math.max(0, Math.min(last, i + (event.key === 'ArrowRight' ? 1 : -1))));
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [last]);

  const ready = !user || loaded;
  const hasStory = ready && recap.days > 0;
  const back = location.state?.from === '/stats' ? '/stats' : '/';
  return (
    <main className={'recap-page theme-' + current} onTouchStart={e => { start.current = [e.touches[0].clientX, e.touches[0].clientY]; }} onTouchEnd={e => {
      if (!start.current || !hasStory) return;
      const dx = e.changedTouches[0].clientX - start.current[0];
      const dy = e.changedTouches[0].clientY - start.current[1];
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) go(current + (dx < 0 ? 1 : -1));
      start.current = null;
    }}>
      <header className="recap-bar"><b>BookLog</b><span>{year} 독서 리캡{!user && ' · 미리보기'}</span><Link to={back} aria-label="회고 닫기"><X /></Link></header>
      {hasStory ? <>
        <nav className="recap-progress" aria-label="회고 장면">{stories.map(([name], i) => <button key={name} onClick={() => go(i)} aria-label={name} aria-current={i === current ? 'step' : undefined} className={i <= current ? 'seen' : ''} />)}</nav>
        <section key={current} className="recap-spread" aria-live={playing ? 'off' : 'polite'}>
          <div className="recap-copy"><small>{current === 0 ? 'READING RECAP' : label}</small><h1>{title}<strong>{value}</strong></h1><p>{caption}</p></div>
          <div className="recap-art" aria-hidden="true">{Array.from({length: 9}, (_, i) => <i key={i} style={{'--i':i}} />)}</div>
        </section>
        <footer className="recap-controls"><span>{String(current + 1).padStart(2,'0')} / {String(stories.length).padStart(2,'0')}</span>
          <button disabled={!current} onClick={() => go(current - 1)} aria-label="이전 장"><ArrowLeft /></button>
          {current < last && <button onClick={() => setPlaying(!playing)} aria-label={playing ? '자동 재생 일시정지' : '자동 재생'}>{playing ? <Pause /> : <Play />}</button>}
          <button className="recap-next" onClick={() => go(current === last ? 0 : current + 1)}>{current === last ? '다시 보기' : current === 0 ? '시작하기' : '다음 장'}{current === last ? <RotateCcw /> : <ArrowRight />}</button>
        </footer>
      </> : <section className="recap-empty"><h1>{ready ? year + '년 독서 기록이 아직 없어요.' : '독서 기록을 불러오는 중이에요.'}</h1><Link to="/">달력으로 돌아가기 →</Link></section>}
    </main>
  );
}
