import Link from "next/link";
import { employmentLabel, fieldLabel, genreLabel, postingHref, roleLabel, spaceKindLabel, type Posting } from "@/types/job";
import { getDeadline, periodText } from "@/lib/format";
import { nearnessLabel, type UserLocation } from "@/lib/location";
import SaveButton from "@/components/SaveButton";

const EMPLOYMENT_CHIP: Record<string, string> = {
  full_time: "bg-blue-50 text-blue-700",
  contract: "bg-violet-50 text-violet-700",
  freelance: "bg-amber-50 text-amber-700",
  intern: "bg-emerald-50 text-emerald-700",
  open_call: "bg-rose-50 text-rose-700",
};

const FIELD_CHIP: Record<string, string> = {
  art: "bg-orange-50 text-orange-700",
  music: "bg-sky-50 text-sky-700",
  dance: "bg-pink-50 text-pink-700",
  gugak: "bg-lime-50 text-lime-700",
  theater: "bg-indigo-50 text-indigo-700",
};

// 대관 카드는 분야 대신 공간 종류를 보여 준다(공연장은 한 분야의 것이 아니다).
const SPACE_CHIP: Record<string, string> = {
  exhibition: "bg-orange-50 text-orange-700",
  performance: "bg-indigo-50 text-indigo-700",
  multi: "bg-teal-50 text-teal-700",
};

export default function PostingCard({
  posting,
  near = null,
  savedIds,
  loggedIn = false,
  featured = false,
}: {
  posting: Posting;
  near?: UserLocation | null;
  /** 로그인 사용자가 저장한 공고 id 목록. 주면 저장 버튼이 보인다. */
  savedIds?: string[];
  loggedIn?: boolean;
  /** 상단 고정 카드(인증 기관 직접 공고) — 흐르는 금빛 테두리로 감싼다. */
  featured?: boolean;
}) {
  const deadline = getDeadline(posting.applyEnd);
  const nearLabel = near ? nearnessLabel(posting, near) : null;
  const isExpired = deadline.kind === "expired";
  const period = periodText(posting.workStart, posting.workEnd);
  const employment = employmentLabel(posting.employmentType);
  const isRental = posting.board === "rental";
  const field = isRental ? null : fieldLabel(posting.field);
  const genre = isRental ? null : genreLabel(posting.genre);
  const role = isRental ? null : roleLabel(posting.role);
  // 대관 칩: "공연·연습 공간", 특정 분야 전용이면 "공연·연습 공간 · 무용"
  const space = isRental
    ? [spaceKindLabel(posting.spaceKind) ?? "복합 공간", fieldLabel(posting.field)].filter(Boolean).join(" · ")
    : null;
  const href = postingHref(posting);

  const card = (
    <Link
      href={href}
      prefetch={false}
      className={
        featured
          ? "block h-full w-full min-w-0 rounded-[13px] bg-gradient-to-b from-[#fffcf2] to-white to-55% p-4"
          : `block w-full min-w-0 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm transition hover:border-stone-400 ${
              isExpired ? "opacity-60" : ""
            }`
      }
    >
      <div className="flex min-w-0 items-center gap-1.5">
        {posting.region && (
          <span
            className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
              nearLabel ? "bg-emerald-700 text-white" : "bg-stone-900 text-white"
            }`}
          >
            {posting.region}
            {nearLabel ? ` · ${nearLabel}` : ""}
          </span>
        )}
        {/* min-w-0 이 있어야 긴 기관명이 카드 박스를 밀어내지 않고 말줄임(…)으로 잘린다. */}
        <h2 className="min-w-0 truncate text-[17px] font-bold leading-snug text-stone-900">
          {posting.organization ?? "기관명 미기재"}
        </h2>
        {posting.orgVerified && (
          <span title="아트잡스가 확인한 기관" className="shrink-0 rounded-full bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">{featured ? "✓ 인증됨" : "✓ 인증"}</span>
        )}
        {field && (
          <span
            className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
              FIELD_CHIP[posting.field ?? ""] ?? "bg-stone-100 text-stone-700"
            }`}
          >
            {genre ? `${field} · ${genre}` : field}
          </span>
        )}
        {space && (
          <span
            className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
              SPACE_CHIP[posting.spaceKind ?? "multi"] ?? "bg-stone-100 text-stone-700"
            }`}
          >
            {space}
          </span>
        )}
      </div>

      {/* 제목은 목록에서 두 줄까지 보여 준다(한 줄로 자르면 정보가 너무 부족해 보임). */}
      <p className="mt-1 line-clamp-2 text-[14.5px] font-medium leading-snug text-stone-700">{posting.title}</p>

      <div className="mt-2.5 flex flex-wrap items-center gap-2">
        {role && (
          <span className="shrink-0 whitespace-nowrap rounded-full bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-600">
            {role}
          </span>
        )}
        {employment && (
          <span
            className={`shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-medium ${
              EMPLOYMENT_CHIP[posting.employmentType ?? ""] ?? "bg-stone-100 text-stone-600"
            }`}
          >
            {employment}
          </span>
        )}
        {period && <span className="truncate text-xs text-stone-500">📅 {period}</span>}
        {posting.salary && (
          <span className="truncate text-xs text-stone-500">💰 {posting.salary}</span>
        )}
      </div>

      <div className="mt-1.5 flex items-center justify-between gap-2">
        <span className="min-w-0 truncate text-xs text-stone-500">
          {posting.address ? `📍 ${posting.address}` : ""}
        </span>
        <span className="flex shrink-0 items-center gap-1.5">
          {savedIds && (
            <SaveButton postingId={posting.id} saved={savedIds.includes(posting.id)} loggedIn={loggedIn} />
          )}
          {deadline.kind !== "none" && (
            <span
              className={`shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold ${
                deadline.kind === "soon" ? "bg-red-50 text-red-600" : "bg-stone-100 text-stone-500"
              }`}
            >
              {deadline.label}
            </span>
          )}
        </span>
      </div>
    </Link>
  );

  if (!featured) return card;
  return <div className="artjobs-featured-frame min-w-0 rounded-2xl p-[3px]">{card}</div>;
}
