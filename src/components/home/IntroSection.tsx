import Link from "next/link";

/** 서비스 소개 영역 (Figma 02-01 / 02-04). 아직 회식이 없는 새 사용자에게만 보여준다 */
export default function IntroSection() {
  return (
    <section>
      <div className="px-6 pt-3 pb-6">
        <h2 className="text-title1 text-gray-900">
          회식, 이제
          <br />
          <span className="text-primary">링크 하나로</span> 정해요
        </h2>
        <p className="mt-[7px] text-sub text-gray-600">날짜·장소 투표부터 막차·택시비, N빵까지</p>
        <Link
          href="/onboarding"
          className="mt-3.5 inline-flex h-8 items-center rounded-sm bg-primary-50 px-[14px] text-caption font-bold text-primary-dark"
        >
          회식날 둘러보기 →
        </Link>
      </div>
      {/* 소개와 목록 사이 회색 띠 */}
      <div className="h-3 bg-gray-100" />
    </section>
  );
}
