const increment = `
  INSERT INTO public_visits (day, course_id, page, views) VALUES (?, ?, ?, ?)
  ON CONFLICT (day, course_id, page) DO UPDATE SET views = views + excluded.views
`;

export function d1Visits(database) {
  return {
    async record(day, courseId, pages) {
      const counts = new Map();
      for (const page of pages) counts.set(page, (counts.get(page) ?? 0) + 1);
      await database.batch([...counts].map(([page, count]) =>
        database.prepare(increment).bind(day, courseId, page, count)));
    },
    async report(start) {
      const { results } = await database.prepare(`
        SELECT course_id AS courseId, page, SUM(views) AS views
        FROM public_visits WHERE day >= ? GROUP BY course_id, page
      `).bind(start).all();
      return results;
    },
  };
}
