"use client";
// 기관 직접 공고의 조회수를 올린다(0019). 화면에는 아무것도 그리지 않는다.
// 서버 렌더가 아니라 브라우저에서 부르는 이유: 저장·지원 뒤 다시 그릴 때와 검색 로봇 방문이 겹쳐 세지지 않도록.
import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

export default function ViewCounter({ postingId }: { postingId: string }) {
  useEffect(() => {
    const key = `aj_viewed_${postingId}`;
    try {
      // 같은 탭에서 새로고침한 것은 한 번으로 센다.
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      /* 저장소를 못 쓰면 그냥 센다 */
    }
    // 실패(0019 적용 전 등)해도 화면에는 영향이 없다. then 을 불러야 요청이 나간다.
    createClient()
      .rpc("bump_posting_view", { p_id: postingId })
      .then(() => {});
  }, [postingId]);
  return null;
}
