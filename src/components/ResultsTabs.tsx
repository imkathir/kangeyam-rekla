"use client";
import { useState } from "react";
import type { Distance, Result } from "@/lib/types";
import { Timer } from "lucide-react";
import { T } from "./T";
import { splitBi } from "@/lib/format";

const medal = (r: number) => (r === 1 ? "1" : r === 2 ? "2" : r === 3 ? "3" : null);

export default function ResultsTabs({ distances, results }: { distances: Distance[]; results: Result[] }) {
  const withResults = distances.filter((d) => results.some((r) => r.distance_id === d.id));
  const tabs = withResults.length ? withResults : distances;
  const [active, setActive] = useState(tabs[0]?.id);
  const rows = results.filter((r) => r.distance_id === active).sort((a, b) => a.rank - b.rank);

  return (
    <div className="mt-6">
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {tabs.map((d) => (
          <button key={d.id} onClick={() => setActive(d.id)}
            className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-bold transition ${active === d.id ? "bg-navy text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"}`}>
            {d.distance_m} M <span className="ml-1 text-xs font-medium opacity-80"><T ta={<span className="font-tamil">{d.category_ta}</span>} en={d.category_en} inline /></span>
          </button>
        ))}
      </div>
      <div className="card mt-4 overflow-hidden">
        {rows.length === 0 ? (
          <p className="p-10 text-center text-slate-500"><T ta="இந்தப் பிரிவுக்கு முடிவுகள் இல்லை" en="No results for this category" inline /></p>
        ) : (
          <>
            <table className="hidden w-full md:table">
              <thead className="bg-slate-50"><tr>
                <th className="th w-20"><T ta="இடம்" en="Rank" inline /></th><th className="th"><T ta="வண்டி" en="Cart" inline /></th><th className="th"><T ta="போட்டியாளர்" en="Participant" inline /></th><th className="th"><T ta="ஊர்" en="Village" inline /></th><th className="th"><T ta="காளைகள்" en="Bulls" inline /></th><th className="th text-right"><T ta="நேரம்" en="Time" inline /></th>
              </tr></thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((r) => (
                  <tr key={r.id} className={r.rank <= 3 ? "bg-amber-50/40" : ""}>
                    <td className="td text-lg font-extrabold text-navy">{medal(r.rank) || `#${r.rank}`}</td>
                    <td className="td"><span className="badge-slate">#{r.cart_no || "-"}</span></td>
                    <td className="td font-semibold text-slate-900"><T ta={<span className="font-tamil">{splitBi(r.participant).ta}</span>} en={splitBi(r.participant).en} inline /></td>
                    <td className="td">{r.village}</td>
                    <td className="td text-slate-500">{r.bull_details}</td>
                    <td className="td text-right font-mono font-bold text-navy">{r.time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <ul className="divide-y divide-slate-100 md:hidden">
              {rows.map((r) => (
                <li key={r.id} className="flex items-center gap-3 p-4">
                  <span className="w-10 text-center text-xl font-extrabold text-navy">{medal(r.rank) || `#${r.rank}`}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold"><T ta={<span className="font-tamil">{splitBi(r.participant).ta}</span>} en={splitBi(r.participant).en} inline /></p>
                    <p className="truncate text-xs text-slate-500">Cart #{r.cart_no} · {r.village} · {r.bull_details}</p>
                  </div>
                  <span className="flex items-center gap-1 font-mono text-sm font-bold text-navy"><Timer size={14} />{r.time}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
