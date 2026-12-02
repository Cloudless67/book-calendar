export function yearlyRecap(readings, year, throughDate) {
  const dates = new Set();
  const books = new Map();
  let pages = 0;

  for (const record of readings) {
    if (!record.date?.startsWith(`${year}-`) || record.date > throughDate || record.status === 'want-to-read') continue;
    const key = record.isbn || JSON.stringify([record.bookTitle, record.author || '']);
    const book = books.get(key) || { title: record.bookTitle, pages: 0, completed: false };
    const recordedPages = record.startPage != null && record.endPage != null
      ? record.endPage - record.startPage
      : record.pagesRead;
    const count = Math.max(0, Number(recordedPages) || 0);
    book.pages += count;
    book.completed ||= record.status === 'completed';
    books.set(key, book);
    dates.add(record.date);
    pages += count;
  }

  const titles = [...books.values()].sort((a, b) => b.pages - a.pages || a.title.localeCompare(b.title, 'ko'));
  return {
    days: dates.size,
    pages,
    completed: titles.filter(book => book.completed).length,
    highlight: titles[0]?.pages > 0 ? titles[0] : null,
  };
}
