# ANY Queries in PostgreSQL: When Planning Takes Longer Than Execution

When developers tune PostgreSQL queries, they usually focus on execution time. They look at indexes, query plans, memory settings, and so on. Planning time rarely gets the same attention. It should. Before PostgreSQL can run a query, it needs a plan. In OLTP workloads with short transactions, planning can account for a substantial share of the total response time. With large `IN` lists and a high `statistics_target`, PostgreSQL can spend hundreds of milliseconds planning a query that runs in just a few milliseconds. That makes speeding up the planner just as important as speeding up execution. Here’s how we found and fixed one of these hidden bottlenecks.

To understand the problem, let’s look at how PostgreSQL estimates selectivity. As the planner builds a query plan, it needs to estimate how many rows will satisfy each predicate. It relies on statistics collected by `ANALYZE`. One key piece of this information is the list of most common values (MCVs). For each column, PostgreSQL stores up to `statistics_target` values along with their frequencies. The default is 100. You can raise it globally with `default_statistics_target` or for a single column with `ALTER TABLE`.

`statistics_target`

```sql
ALTER TABLE users ALTER COLUMN status SET STATISTICS 1000;
```

A higher target can give you more accurate statistics, but it can also mean a longer MCV list. You can inspect the values and their frequencies in `pg_stats`.

`pg_stats`

```sql
SELECT most_common_vals, most_common_freqs
FROM pg_stats
WHERE tablename = 'users' AND attname = 'status';
most_common_vals          | most_common_freqs
--------------------------+-------------------
{active,inactive,pending} | {0.70,0.20,0.10}
```

When the planner encounters a predicate like `WHERE status = 'active'`, it finds `active` in the MCV list and reads off its frequency, 0.70. That gives it an accurate estimate. The planner takes a similar approach to joins. To estimate how many rows an equality join will produce, it compares the MCV lists for both columns to find values they have in common. The same logic applies to `IN` and `ANY`. The planner compares the elements of the `IN` list with the column’s MCVs to estimate what fraction of rows will pass the filter.

In November 2025, PostgreSQL merged commit [057012b](https://github.com/postgres/postgres/commit/057012b) to speed up join selectivity estimation. Previously, the planner compared every value in one MCV list with every value in the other. That nested loop took O(N × M) time. It’s now common to set `default_statistics_target` to several hundred or even several thousand. With MCV lists that long, quadratic growth becomes a real problem. The fix was a classic one. Once the combined size of the lists reaches a threshold of 200 values, the planner builds a hash table, bringing the complexity down to O(N + M). The same commit also eliminated a redundant second pass over the MCVs when estimating semi-join selectivity.

Once we’d sped up joins, we realized that expressions like `WHERE x IN (...)`, `WHERE x = ANY(ARRAY[...])`, and `WHERE x <> ALL(ARRAY[...])` had the same problem. When MCV statistics are available for a column, the planner compares every element of the `IN` list with every MCV. It’s the same nested loop with the same O(N × M) complexity. As `statistics_target` increases, the MCV list grows and the planner spends more time on comparisons. Here’s how planning time changed as we varied `statistics_target` for a `bytea` column with 10,000 elements in the `IN` list.

| statistics_target | Planning time (ms) |
| ---: | ---: |
| 100 | 0.984 |
| 500 | 1.260 |
| 1000 | 4.183 |
| 2500 | 64.715 |
| 5000 | 251.619 |
| 7500 | 562.775 |
| 10 000 | 998.330 |

The growth is clearly nonlinear, as you’d expect from a quadratic algorithm. At `statistics_target = 10000`, planning a single query takes nearly a second.

We used the same approach that worked for joins. We build a hash table from the shorter list and scan the longer one once. That brings the complexity down to O(N + M). At `statistics_target = 10000`, planning time drops from about 1,000 ms to just 3.5 ms.

| statistics_target | Planning time without patch (ms) | Planning time with patch (ms) | Speedup (×) |
| ---: | ---: | ---: | ---: |
| 100 | 0.984 | 0.697 | 1.41 |
| 500 | 1.260 | 0.984 | 1.28 |
| 1000 | 4.183 | 1.825 | 2.29 |
| 2500 | 64.715 | 1.298 | 49.86 |
| 5000 | 251.619 | 4.751 | 52.96 |
| 7500 | 562.775 | 2.895 | 194.40 |
| 10 000 | 998.330 | 3.561 | 280.36 |

While the main patch was under review, a smaller change landed on the master branch in March 2026. Commit [c95cd29](https://github.com/postgres/postgres/commit/c95cd29) addresses an important special case. With a strict comparison operator, `x <> ALL(ARRAY[..., NULL, ...])` can never return `true` if the array contains even one `NULL`. The planner used to examine every element of the array before arriving at a selectivity of zero. Now it exits the loop and returns 0.0 as soon as it encounters a `NULL`.

We can take this optimization further. The commit message already hinted at the next step. In a `WHERE` clause, `x <> ALL(ARRAY[..., NULL, ...])` with a strict operator can return only `false` or `NULL`. Either way, `WHERE` discards the row. During constant folding, PostgreSQL could therefore simplify the entire condition to `false` before it starts considering scan plans. That would let the planner omit the scan altogether. A separate patch proposing this change is [under discussion](https://commitfest.postgresql.org/patch/6901/) on PostgreSQL CommitFest. If it’s accepted, we’ll go from estimating more quickly that no rows will match to skipping the scan entirely.

Planning time matters. If you use a high `statistics_target` and large `IN` lists, the planner can spend more time estimating selectivity than PostgreSQL spends executing the query. These changes help keep more accurate statistics from creating new performance problems. The patch is currently [under review](https://commitfest.postgresql.org/patch/6356/) on PostgreSQL CommitFest.
