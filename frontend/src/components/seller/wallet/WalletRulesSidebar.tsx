"use client";

import React from "react";
import { WITHDRAWAL_RULES, WITHDRAWAL_STEPS } from "./walletHelpers";

export function WalletRulesSidebar() {
  return (
    <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-6">
      <div className="bg-seller-surfacewhite border border-seller-hairline rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-seller-hairline">
          <h3 className="text-base font-bold text-seller-textprimary">
            Aturan Penarikan
          </h3>
        </div>
        <div className="divide-y divide-seller-hairline">
          {WITHDRAWAL_RULES.map((r) => (
            <div
              key={r.label}
              className="px-5 py-3 flex items-center justify-between gap-3 text-sm"
            >
              <span className="text-seller-textsecondary">{r.label}</span>
              <span className="font-bold text-seller-textprimary font-tabular">
                {r.value}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-seller-surfacewhite border border-seller-hairline rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-seller-hairline">
          <h3 className="text-base font-bold text-seller-textprimary">
            Alur Penarikan
          </h3>
        </div>
        <div className="p-5 space-y-4">
          {WITHDRAWAL_STEPS.map((s, i) => (
            <div key={s.title} className="flex gap-3">
              <div className="w-6 h-6 shrink-0 rounded-full bg-seller-primary-light text-seller-semgreen text-xs font-bold flex items-center justify-center">
                {i + 1}
              </div>
              <div>
                <div className="text-sm font-bold text-seller-textprimary">
                  {s.title}
                </div>
                <div className="text-xs text-seller-textsecondary leading-relaxed">
                  {s.desc}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}