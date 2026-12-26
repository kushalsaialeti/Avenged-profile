import { db } from "@/lib/server";
import { route, reply } from "@/lib/http";
export const GET = route(
  async () => {
    const since = Date.now() - 7 * 86400000,
      sql = db();
    const [leads, [overview], pages, sections] = await Promise.all([
      sql`select * from portfolio.leads order by created desc`,
      sql`select count(distinct session)::int sessions, (count(*) filter(where action='visit'))::int views,
    round(avg(value) filter(where action='depth'))::int depth,(count(*) filter(where action='quiz'))::int quizzes,
    (count(*) filter(where action='project'))::int clicks from portfolio.visits where created>=${since}`,
      sql`select path,count(*)::int total from portfolio.visits where action='visit' and created>=${since} group by path order by total desc limit 25`,
      sql`select path,round(avg(value))::int seconds from portfolio.visits where action='section' and created>=${since} group by path order by seconds desc`,
    ]);
    return reply({ leads, overview, pages, sections });
  },
  { read: true, privateRoute: true },
);
