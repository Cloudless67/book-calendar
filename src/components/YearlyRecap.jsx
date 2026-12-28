import React from 'react';
import { useAtomValue } from 'jotai';
import { Bookmark } from 'lucide-react';
import { isReadingsLoadedAtom, userAtom } from '../store';
import { yearlyRecap } from '../lib/yearlyRecap';

export default function YearlyRecap({ readings, year, throughDate }) {
  const user = useAtomValue(userAtom);
  const loaded = useAtomValue(isReadingsLoadedAtom);
  if (!user || !loaded) return null;

  const recap = yearlyRecap(readings.filter(record => record.user_id === user.id), year, throughDate);
  return (
    <section aria-label="연말 독서 회고" className="mb-6 rounded-2xl bg-primary-900 p-5 text-white sm:p-6">
      <h3 className="flex items-center gap-2 text-lg font-bold">
        <Bookmark size={18} aria-hidden="true" className="text-primary-300" />
        {year}년 나의 독서 회고
      </h3>
      {recap.days ? (
        <>
          <dl className="my-4 grid grid-cols-3 gap-3">
            {[
              ['기록한 날', recap.days, '일'],
              ['읽은 분량', recap.pages, '쪽'],
              ['완독한 책', recap.completed, '권'],
            ].map(([label, value, unit]) => (
              <div key={label}>
                <dt className="text-xs text-primary-200">{label}</dt>
                <dd className="mt-1 text-xl font-bold sm:text-2xl">{value.toLocaleString('ko-KR')}<span className="ml-1 text-sm">{unit}</span></dd>
              </div>
            ))}
          </dl>
          {recap.highlight && (
            <p className="border-t border-primary-800 pt-3 text-sm leading-relaxed text-primary-100">
              가장 많은 페이지를 읽은 책은 <strong className="text-white">《{recap.highlight.title}》</strong>예요. 총 {recap.highlight.pages.toLocaleString('ko-KR')}쪽을 읽었어요.
            </p>
          )}
        </>
      ) : (
        <p className="mt-2 text-sm text-primary-200">{year}년에 읽은 책을 기록하면 여기에 회고가 쌓여요.</p>
      )}
    </section>
  );
}
