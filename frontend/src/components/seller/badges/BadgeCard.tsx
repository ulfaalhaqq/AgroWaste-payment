"use client";

import React from "react";
import { BadgeItem } from "./badgesData";

interface BadgeCardProps {
  badge: BadgeItem;
  totalSold: number;
}

export function BadgeCard({ badge, totalSold }: BadgeCardProps) {
  const isUnlocked = totalSold >= badge.target;
  const percentage = Math.min(100, Math.round((totalSold / badge.target) * 100));
  const remaining = Math.max(0, badge.target - totalSold);

  return (
    <div
      className={`bg-seller-surfacewhite border border-seller-hairline rounded-2xl p-6 text-center flex flex-col items-center justify-between relative ${
        !isUnlocked ? "opacity-75" : ""
      }`}
    >
      <div className="flex flex-col items-center w-full">
        <div className="relative w-32 h-32 mb-6 flex items-center justify-center">
          {/* Badge Graphic */}
          {badge.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={badge.image}
              alt={badge.name}
              className={`w-full h-full object-contain drop-shadow-md transition-transform duration-300 hover:scale-105 ${
                !isUnlocked ? "grayscale opacity-50" : ""
              }`}
            />
          ) : (
            <div
              className={`w-full h-full rounded-full bg-gradient-to-br ${
                isUnlocked ? badge.gradient : "from-[#EAE6E1] to-[#D5CFC6]"
              } flex items-center justify-center border-4 border-white shadow-lg relative`}
            >
              {isUnlocked ? (
                <svg
                  className="w-10 h-10 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              ) : (
                <svg
                  className="w-10 h-10 text-seller-textsecondary"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                  />
                </svg>
              )}
            </div>
          )}

          {/* Status Indicator */}
          <div
            className={`absolute bottom-0 right-0 w-7 h-7 rounded-full ${
              isUnlocked
                ? "bg-seller-primary text-white"
                : "bg-[#B5ADA3] text-white"
            } flex items-center justify-center border-2 border-white shadow-md z-10`}
          >
            {isUnlocked ? (
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={3}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            ) : (
              <svg
                className="w-3.5 h-3.5 text-white"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
            )}
          </div>
        </div>

        <h3 className="text-xl font-bold text-seller-textprimary">
          {badge.name}
        </h3>
        <span className="text-xs text-seller-textsecondary block mt-1 mb-4">
          {isUnlocked ? `Tingkat: ${badge.tier}` : "Belum Tercapai"}
        </span>

        <p className="text-xs text-seller-textsecondary px-2 mb-6 leading-relaxed">
          {badge.description}
        </p>
      </div>

      <div className="w-full text-left mt-auto">
        <div className="flex justify-between text-[10px] font-bold text-seller-textprimary mb-1.5">
          <span>
            {totalSold.toLocaleString("id-ID")} kg /{" "}
            {badge.target.toLocaleString("id-ID")} kg
          </span>
          <span
            className={
              isUnlocked ? "text-seller-primary" : "text-seller-textsecondary"
            }
          >
            {percentage}%
          </span>
        </div>
        <div className="w-full bg-seller-warmbg h-1.5 rounded-full overflow-hidden mb-2">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              isUnlocked ? "bg-seller-primary" : "bg-[#B5ADA3]"
            }`}
            style={{ width: `${percentage}%` }}
          />
        </div>
        <p className="text-[10px] text-seller-textsecondary text-center">
          {isUnlocked
            ? "Lencana ini telah aktif!"
            : `${remaining.toLocaleString("id-ID")} kg lagi menuju lencana ini`}
        </p>
      </div>
    </div>
  );
}