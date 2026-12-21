// 인증 기관이 아트잡스에 직접 올린 공고의 상단 고정 자리. 홈과 게시판 목록 맨 위에서 쓴다.
// 0건이면 아무것도 그리지 않는다.
import PostingCard from "@/components/PostingCard";
import type { UserLocation } from "@/lib/location";
import type { Posting } from "@/types/job";

const FEATURED_MAX = 10;

/** 모집중 공고를 상단 고정(인증 기관 직접 등록)과 나머지로 나눈다. 고정한 공고는 나머지에서 빠진다. */
export function splitFeatured(living: Posting[]): { featured: Posting[]; rest: Posting[] } {
  const featured = living.filter((p) => p.orgUserId && p.orgVerified).slice(0, FEATURED_MAX);
  return { featured, rest: living.filter((p) => !featured.includes(p)) };
}

export default function FeaturedPostings({
  postings,
  near,
  savedIds,
  loggedIn,
  className = "",
}: {
  postings: Posting[];
  near: UserLocation | null;
  savedIds: string[] | undefined;
  loggedIn: boolean;
  className?: string;
}) {
  if (postings.length === 0) return null;
  return (
    <section aria-label="인증 기관이 직접 올린 공고" className={className}>
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <h2 className="flex items-center gap-1.5 text-[15px] font-bold text-stone-900">
          <span aria-hidden className="text-[#c8961e]">★</span>
          기관이 직접 올린 공고
          <span className="rounded-full bg-[#fff3cd] px-1.5 py-0.5 text-[11px] font-bold text-[#8a5a0b]">{postings.length}</span>
        </h2>
        <span className="rounded-full border border-[#e9c46a] bg-[#fff8e1] px-2 py-0.5 text-[11px] font-semibold text-[#8a5a0b]">
          ✓ 인증 기관
        </span>
      </div>
      <div className={`mt-2.5 grid gap-3 ${postings.length > 1 ? "md:grid-cols-2" : ""}`}>
        {postings.map((p) => (
          <PostingCard key={p.id} featured posting={p} near={near} savedIds={savedIds} loggedIn={loggedIn} />
        ))}
      </div>
    </section>
  );
}
