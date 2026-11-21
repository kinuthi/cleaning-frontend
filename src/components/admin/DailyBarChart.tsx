"use client";

import { useState } from "react";

/**
 * Single-series bar chart (one hue, no legend: the card title names it).
 * Bars have 4px rounded tops on a shared baseline and a 2px gap; hovering a
 * column shows a tooltip. A visually hidden table carries the same data.
 */
export function DailyBarChart({ data, label }: { data: { date: string; count: number }[]; label: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...data.map((d) => d.count));
  const ticks = max <= 4 ? Array.from({ length: max + 1 }, (_, i) => i) : [0, Math.round(max / 2), max];
  const fmt = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString(undefined, { month: "short", day: "numeric", timeZone: "UTC" });

  return (
    <div>
      <div className="relative flex h-48 gap-3">
        {/* y axis */}
        <div className="relative w-6 shrink-0 text-right text-[11px] text-slate-400">
          {ticks.map((t) => (
            <span key={t} className="absolute right-0 -translate-y-1/2" style={{ bottom: `${(t / max) * 100}%` }}>
              {t}
            </span>
          ))}
        </div>
        <div className="relative flex-1">
          {/* recessive gridlines */}
          {ticks.map((t) => (
            <div key={t} className="absolute inset-x-0 border-t border-slate-100" style={{ bottom: `${(t / max) * 100}%` }} />
          ))}
          <div className="absolute inset-0 flex items-end gap-[2px]" onMouseLeave={() => setHover(null)}>
            {data.map((d, i) => (
              <div
                key={d.date}
                className="relative flex h-full flex-1 cursor-default items-end"
                onMouseEnter={() => setHover(i)}
              >
                <div
                  className={`w-full rounded-t-[4px] transition-colors ${hover === i ? "bg-navy-800" : "bg-navy-600"}`}
                  style={{ height: d.count ? `${(d.count / max) * 100}%` : "2px", opacity: d.count ? 1 : 0.25 }}
                />
                {hover === i && (
                  <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 rounded-lg bg-navy-950 px-2.5 py-1.5 text-xs whitespace-nowrap text-white shadow-lg">
                    <span className="block text-navy-200">{fmt(d.date)}</span>
                    <span className="font-medium">
                      {d.count} {label}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
      {/* x axis: first, middle, last */}
      <div className="mt-2 ml-9 flex justify-between text-[11px] text-slate-400">
        <span>{data[0] && fmt(data[0].date)}</span>
        <span>{data[Math.floor(data.length / 2)] && fmt(data[Math.floor(data.length / 2)].date)}</span>
        <span>{data.at(-1) && fmt(data.at(-1)!.date)}</span>
      </div>
      <table className="sr-only">
        <caption>{label} per day</caption>
        <tbody>
          {data.map((d) => (
            <tr key={d.date}>
              <th>{d.date}</th>
              <td>{d.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
