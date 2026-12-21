// 운영자 즉시 알림 메일. 서버 액션에서만 부른다. 사이트 안 알림은 DB 트리거(0020)가 따로 남긴다.
// - 받는 주소: 환경변수 ADMIN_NOTIFY_EMAIL, 없으면 문의 이메일(BUSINESS.email).
// - 응답을 보낸 뒤에 보내므로(after) 제출 화면을 늦추지 않고, 실패해도 본 작업은 그대로다.
import { after } from "next/server";
import { BUSINESS, SITE_URL } from "@/lib/site";
import { sendEmail } from "./send";

const esc = (v: string) => v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function alertAdmin({ title, detail, path }: { title: string; detail: string; path: string }): void {
  after(async () => {
    const res = await sendEmail({
      to: process.env.ADMIN_NOTIFY_EMAIL || BUSINESS.email,
      subject: `[아트잡스 운영] ${title} — ${detail}`,
      html: `<div style="font-family:sans-serif;max-width:560px;color:#111">
  <h2 style="font-size:18px">${esc(title)}</h2>
  <p style="font-size:14px;line-height:1.6">${esc(detail)}</p>
  <a href="${SITE_URL}${path}" style="display:inline-block;background:#1c1917;color:#fff;text-decoration:none;padding:10px 18px;border-radius:8px;font-size:14px">관리자에서 확인하기</a>
</div>`,
    });
    if (!res.ok) console.warn("[adminAlert] 메일 발송 실패:", res.error);
  });
}
