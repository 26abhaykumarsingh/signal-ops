"use client";
import { stats } from "./stats.mjs";
import { useState, useEffect } from "react";
import {
  Activity,
  Layers,
  CalendarDays,
  ArrowUpRight,
  Search,
  TriangleAlert,
  DollarSign,
  Database,
  ChevronRight,
  X,
  ChartNoAxesColumnIncreasing,
} from "lucide-react";

const fmt = (n) => n.toLocaleString("en-US");
const pct = (n) => (n == null ? "—" : n.toFixed(2) + "%");
const money = (n) =>
  n == null
    ? "—"
    : n.toLocaleString("en-US", { style: "currency", currency: "USD" });
const labels = ["Error rate", "Requests", "Cost"];
const display = [pct, fmt, money];

function Chart({ values, days, index }) {
  const [hover, set] = useState(null);
  const max = Math.max(...values, 0.01) * 1.12;
  const x = (i) =>
    values.length === 1 ? 300 : (i * 600) / (values.length - 1);
  const y = (v) => 150 - (150 * v) / max;
  const axis = (v) =>
    index === 0
      ? pct(v)
      : (index === 2 ? "$" : "") +
        Intl.NumberFormat("en", {
          notation: "compact",
          maximumFractionDigits: 1,
        }).format(v);
  const points = values
    .map((v, i) => (v == null ? "" : x(i) + "," + y(v)))
    .join(" ")
    .split(/  +/)
    .map((p) => p.trim())
    .filter(Boolean);
  return (
    <div className="graph">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="gridline" style={{ top: (i * 100) / 3 + "%" }}>
          <small>{axis((max * (3 - i)) / 3)}</small>
        </div>
      ))}
      <svg
        viewBox="0 0 600 150"
        preserveAspectRatio="none"
        width="100%"
        height="100%"
      >
        <defs>
          <linearGradient id="fade" x2="0" y2="1">
            <stop stopColor="#19b59e" stopOpacity=".28" />
            <stop offset="1" stopColor="#19b59e" stopOpacity=".015" />
          </linearGradient>
        </defs>
        {points.map((p) => (
          <g key={p}>
            <polygon
              points={
                p.split(",")[0] +
                ",150 " +
                p +
                " " +
                p.split(" ").at(-1).split(",")[0] +
                ",150"
              }
              fill="url(#fade)"
            />
            <polyline
              points={p}
              fill="none"
              stroke="#009980"
              strokeWidth="3"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          </g>
        ))}
      </svg>
      {days.map((d, i) => (
        <button
          key={d}
          className="hit"
          style={{ left: x(i) / 6 + "%", width: 90 / days.length + "%" }}
          onMouseEnter={() => set(i)}
          onMouseLeave={() => set(null)}
          onFocus={() => set(i)}
          onBlur={() => set(null)}
          aria-label={
            d +
            " " +
            (values[i] == null ? "Missing" : display[index](values[i]))
          }
        >
          {values[i] != null && <i style={{ top: y(values[i]) / 1.5 + "%" }} />}
          {(i % Math.ceil(days.length / 6) === 0 || i === days.length - 1) && (
            <small>Oct {+d.slice(-2)}</small>
          )}
          {hover === i && (
            <b>
              Oct {+d.slice(-2)} ·{" "}
              {values[i] == null ? "No data" : display[index](values[i])}
            </b>
          )}
        </button>
      ))}
    </div>
  );
}
export default function Home() {
  const [data, load] = useState(),
    [service, select] = useState(""),
    [start, from] = useState("2026-10-01"),
    [end, to] = useState("2026-10-30"),
    [q, search] = useState(""),
    [index, metric] = useState(0),
    [notes, toggle] = useState(false);
  useEffect(() => {
    fetch(process.env.NEXT_PUBLIC_USAGE_URL || "/api/usage")
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then(load)
      .catch(() => load(false));
  }, []);
  if (!data)
    return (
      <main>
        {data === false ? (
          <button onClick={() => location.reload()}>
            Couldn’t load usage. Retry
          </button>
        ) : (
          "Loading service usage…"
        )}
      </main>
    );
  const services = [...new Set(data.rows.map((r) => r.service))].sort();
  const days = [...new Set(data.rows.map((r) => r.date))].filter(
    (d) => d >= start && d <= end,
  );
  const rows = data.rows.filter(
    (r) => days.includes(r.date) && (!service || service === r.service),
  );
  const total = stats(rows);
  const daily = days.map((d) => stats(rows.filter((r) => r.date === d)));
  const size = Math.min(7, Math.floor(days.length / 2));
  const table = (service ? [service] : services)
    .map((name) => {
      const subset = rows.filter((r) => r.service === name);
      const rate = (dates) =>
        stats(subset.filter((r) => dates.includes(r.date)))[0];
      const before = rate(days.slice(-2 * size, -size)),
        after = rate(days.slice(-size));
      return {
        name,
        values: stats(subset),
        count: subset.length,
        before,
        after,
        delta: size && before != null && after != null ? after - before : null,
      };
    })
    .sort((a, b) => b.values[3] - a.values[3]);
  const worst = table
    .filter((t) => t.delta != null)
    .sort((a, b) => b.delta - a.delta)[0];
  const matches = table.filter((t) => t.name.includes(q.trim().toLowerCase()));
  function focus(s) {
    select(s);
    search("");
    metric(0);
  }
  const partial = rows.some((r) => r.cost_usd == null);
  return (
    <>
      <header>
        <nav>
          <strong>
            <Activity />
            Signal
          </strong>
          <span>Operations</span>
          <button onClick={() => toggle(!notes)}>
            <Database size={15} /> Data notes ({data.notes.length}){" "}
            {notes && <X size={15} />}
          </button>
        </nav>
      </header>
      <main>
        {notes && (
          <section>
            {data.notes.map((n) => (
              <p key={n}>{n}</p>
            ))}
          </section>
        )}
        <div className="row title">
          <h1>Service overview</h1>
          <div className="filters">
            <label>
              <Layers size={16} />
              <select
                aria-label="Service"
                value={service}
                onChange={(e) => focus(e.target.value)}
              >
                <option value="">All services</option>
                {services.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <label>
              <CalendarDays size={16} />
              <input
                aria-label="From"
                type="date"
                value={start}
                min="2026-10-01"
                max={end}
                onChange={(e) =>
                  e.target.validity.valid &&
                  e.target.value &&
                  from(e.target.value)
                }
              />
              –
              <input
                aria-label="Through"
                type="date"
                min={start}
                max="2026-10-30"
                value={end}
                onChange={(e) =>
                  e.target.validity.valid &&
                  e.target.value &&
                  to(e.target.value)
                }
              />
            </label>
          </div>
        </div>
        <div className="cards">
          {[1, 0, 2].map((k, j) => {
            const Icon = [
              ChartNoAxesColumnIncreasing,
              TriangleAlert,
              DollarSign,
            ][j];
            return (
              <section key={k}>
                <div className="caption">
                  <Icon size={17} />
                  {["Total requests", "Error rate", "Reported cost"][j]}
                </div>
                <strong>{total[k] == null ? "—" : display[k](total[k])}</strong>
                <small>
                  {
                    [
                      rows.length +
                        " of " +
                        days.length * table.length +
                        " service-days reported",
                      fmt(total[3]) + " failed requests",
                      partial
                        ? "Partial · 1 cost excluded"
                        : "USD · reported days",
                    ][j]
                  }
                </small>
              </section>
            );
          })}
        </div>
        <div className="middle">
          <section>
            <div className="row">
              <h2>Daily trend</h2>
              <div className="tabs">
                {labels.map((l, i) => (
                  <button
                    key={l}
                    aria-pressed={i === index}
                    onClick={() => metric(i)}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>
            <Chart
              key={start + end + index + service}
              values={daily.map((r) => r[index])}
              days={days}
              index={index}
            />
          </section>
          <aside>
            <div className="caption">
              <Activity size={17} />{" "}
              {worst?.delta > 0
                ? "Largest error rate increase"
                : "Error rate review"}
            </div>
            {worst ? (
              <>
                <h2>{worst.name}</h2>
                <strong>
                  {pct(worst.after)}{" "}
                  <em>
                    {worst.delta > 0 ? "+" : ""}
                    {worst.delta.toFixed(2)} pp
                  </em>
                </strong>
                <p>
                  From {pct(worst.before)} to {pct(worst.after)} in the last{" "}
                  {size} {size === 1 ? "day" : "days"} vs. the previous {size}.
                </p>
                <button onClick={() => focus(service ? "" : worst.name)}>
                  {service ? "View all services" : "Inspect service"}{" "}
                  <ArrowUpRight size={17} />
                </button>
              </>
            ) : (
              <p>
                Select at least two days with reported traffic to compare error
                rates.
              </p>
            )}
          </aside>
        </div>
        <section className="list">
          <div className="row">
            <h2>Service breakdown</h2>
            <label>
              <Search size={16} />
              <input
                type="search"
                placeholder="Search services"
                aria-label="Search services"
                value={q}
                onChange={(e) => search(e.target.value)}
              />
            </label>
          </div>
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  {[
                    "Service",
                    "Days",
                    "Requests",
                    "Errors",
                    "Error rate",
                    "Cost (USD)",
                    "",
                  ].map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {matches.map(({ name, count, values: v }) => (
                  <tr key={name} onClick={() => focus(service ? "" : name)}>
                    <td>
                      <button>{name}</button>
                    </td>
                    <td>
                      {count}/{days.length}
                    </td>
                    <td>{v[1] ? fmt(v[1]) : "—"}</td>
                    <td>{count ? fmt(v[3]) : "—"}</td>
                    <td>
                      <span className={v[0] >= 1 ? "high" : ""}>
                        {pct(v[0])}
                      </span>
                    </td>
                    <td>
                      {money(v[2])}
                      {partial && name === "search" ? " *" : ""}
                    </td>
                    <td>
                      <ChevronRight size={16} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!matches.length && <p>No matching services.</p>}
          <footer>
            Sorted by failed requests · Rates of 1% or more are highlighted.
            {partial && " * Partial cost."}
          </footer>
        </section>
      </main>
    </>
  );
}
