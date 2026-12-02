import type { Metadata } from "next";

// 디자인 토큰 확인용 임시 페이지 (Figma 회식날 > Design 기준)
export const metadata: Metadata = {
  title: "디자인 토큰 | 회식날",
  robots: { index: false },
};

// Tailwind가 클래스를 찾을 수 있도록 클래스 이름을 문자열 그대로 적는다.
const colorGroups = [
  {
    title: "Brand",
    colors: [
      { name: "primary", hex: "#7A5AF9", className: "bg-primary" },
      { name: "primary-dark", hex: "#5B3AE0", className: "bg-primary-dark" },
      { name: "primary-100", hex: "#D7D0F5", className: "bg-primary-100" },
      { name: "primary-50", hex: "#F1EDFF", className: "bg-primary-50" },
      { name: "primary-25", hex: "#F8F6FF", className: "bg-primary-25" },
    ],
  },
  {
    title: "Gray",
    colors: [
      { name: "gray-50", hex: "#F9FAFB", className: "bg-gray-50" },
      { name: "gray-100", hex: "#F2F4F6", className: "bg-gray-100" },
      { name: "gray-200", hex: "#E5E8EB", className: "bg-gray-200" },
      { name: "gray-300", hex: "#D1D6DB", className: "bg-gray-300" },
      { name: "gray-400", hex: "#B0B8C1", className: "bg-gray-400" },
      { name: "gray-500", hex: "#8B95A1", className: "bg-gray-500" },
      { name: "gray-600", hex: "#6B7684", className: "bg-gray-600" },
      { name: "gray-700", hex: "#4E5968", className: "bg-gray-700" },
      { name: "gray-800", hex: "#333D4B", className: "bg-gray-800" },
      { name: "gray-900", hex: "#191F28", className: "bg-gray-900" },
    ],
  },
  {
    title: "Surface · Tag",
    colors: [
      { name: "surface-box", hex: "#F4F5F7", className: "bg-surface-box" },
      { name: "surface-tag", hex: "#F2F3F5", className: "bg-surface-tag" },
      { name: "tag", hex: "#5F6368", className: "bg-tag" },
      { name: "tag-strong", hex: "#3C4043", className: "bg-tag-strong" },
      { name: "tag-weak", hex: "#9AA0A6", className: "bg-tag-weak" },
    ],
  },
  {
    title: "Status",
    colors: [
      { name: "red", hex: "#F04452", className: "bg-red" },
      { name: "red-50", hex: "#FFEEEE", className: "bg-red-50" },
      { name: "red-light", hex: "#FFF0F0", className: "bg-red-light" },
      { name: "sunday", hex: "#E5484D", className: "bg-sunday" },
      { name: "orange", hex: "#F57800", className: "bg-orange" },
      { name: "orange-text", hex: "#E8590C", className: "bg-orange-text" },
      { name: "orange-light", hex: "#FFC266", className: "bg-orange-light" },
      { name: "orange-50", hex: "#FFF4E5", className: "bg-orange-50" },
      { name: "green", hex: "#03B26C", className: "bg-green" },
      { name: "green-50", hex: "#E5F8EF", className: "bg-green-50" },
    ],
  },
  {
    title: "Avatar",
    colors: [
      { name: "avatar-blue", hex: "#2D9CDB", className: "bg-avatar-blue" },
      { name: "avatar-pink", hex: "#E2558F", className: "bg-avatar-pink" },
      { name: "avatar-rose", hex: "#F2668B", className: "bg-avatar-rose" },
    ],
  },
  {
    title: "Transit",
    colors: [
      { name: "line-1", hex: "#0052A4", className: "bg-line-1" },
      { name: "line-2", hex: "#00A84D", className: "bg-line-2" },
      { name: "line-3", hex: "#EF7C1C", className: "bg-line-3" },
      { name: "line-4", hex: "#00A5DE", className: "bg-line-4" },
      { name: "line-5", hex: "#996CAC", className: "bg-line-5" },
      { name: "line-7", hex: "#747F00", className: "bg-line-7" },
      { name: "line-8", hex: "#E6186C", className: "bg-line-8" },
      { name: "line-9", hex: "#BDB092", className: "bg-line-9" },
      { name: "line-shinbundang", hex: "#D4003B", className: "bg-line-shinbundang" },
      { name: "line-suinbundang", hex: "#F5A200", className: "bg-line-suinbundang" },
      { name: "line-gyeongui", hex: "#77C4A3", className: "bg-line-gyeongui" },
      { name: "line-airport", hex: "#0090D2", className: "bg-line-airport" },
      { name: "bus-trunk", hex: "#3D5BAB", className: "bg-bus-trunk" },
      { name: "bus-branch", hex: "#5BB025", className: "bg-bus-branch" },
      { name: "bus-express", hex: "#E60012", className: "bg-bus-express" },
    ],
  },
  {
    title: "Category",
    colors: [
      { name: "category-meat", hex: "#FFE9E3", className: "bg-category-meat" },
      { name: "category-korean", hex: "#FFF3D9", className: "bg-category-korean" },
      { name: "category-chinese", hex: "#FDE7E7", className: "bg-category-chinese" },
      { name: "category-japanese", hex: "#E6F0FF", className: "bg-category-japanese" },
      { name: "category-western", hex: "#EFE9FF", className: "bg-category-western" },
      { name: "category-pub", hex: "#FFF6D6", className: "bg-category-pub" },
      { name: "category-seafood", hex: "#E2F6F3", className: "bg-category-seafood" },
    ],
  },
];

const typeScale = [
  { name: "text-title1", spec: "26px · Bold · -0.8px · 135%", className: "text-title1" },
  { name: "text-title2", spec: "20px · Bold · -0.5px", className: "text-title2" },
  { name: "text-heading font-bold", spec: "17px · Bold", className: "text-heading font-bold" },
  { name: "text-body font-bold", spec: "16px · Bold", className: "text-body font-bold" },
  { name: "text-body font-medium", spec: "16px · Medium", className: "text-body font-medium" },
  { name: "text-sub", spec: "15px · Regular", className: "text-sub text-gray-600" },
  { name: "text-label font-bold", spec: "14px · Bold", className: "text-label font-bold" },
  { name: "text-caption", spec: "13px · Regular", className: "text-caption text-gray-500" },
  { name: "text-small font-medium", spec: "12px · Medium", className: "text-small font-medium" },
];

const radii = [
  { name: "xs", value: "4px", className: "rounded-xs" },
  { name: "sm", value: "8px", className: "rounded-sm" },
  { name: "md", value: "12px", className: "rounded-md" },
  { name: "lg", value: "14px", className: "rounded-lg" },
  { name: "xl", value: "16px", className: "rounded-xl" },
  { name: "2xl", value: "20px", className: "rounded-2xl" },
  { name: "sheet", value: "28px", className: "rounded-t-sheet" },
  { name: "pill", value: "99px", className: "rounded-pill" },
];

const press = "transition duration-150 ease-standard active:scale-[0.98] disabled:scale-100";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="px-6 pt-6 pb-2">
      <h2 className="mb-3 text-title2">{title}</h2>
      {children}
    </section>
  );
}

export default function DesignPage() {
  return (
    <main className="pb-[120px]">
      <header className="px-6 pt-3 pb-6">
        <h1 className="text-title1">
          회식날 <span className="text-primary">디자인 토큰</span>
        </h1>
        <p className="mt-1.5 text-sub text-gray-600">
          Figma 시안과 같게 보이는지 확인하는 페이지예요.
        </p>
      </header>

      <div className="h-3 bg-gray-100" />

      <Section title="색상">
        <div className="flex flex-col gap-5">
          {colorGroups.map((group) => (
            <div key={group.title}>
              <p className="mb-2 text-caption text-gray-500">{group.title}</p>
              <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {group.colors.map((color) => (
                  <li
                    key={color.name}
                    className="flex items-center gap-3 rounded-md border border-gray-200 p-2"
                  >
                    <span className={`size-10 shrink-0 rounded-sm ${color.className}`} />
                    <span className="min-w-0">
                      <span className="block truncate text-label font-bold">{color.name}</span>
                      <span className="block text-caption text-gray-500 tabular-nums">
                        {color.hex}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      <Section title="글자 크기">
        <ul className="flex flex-col divide-y divide-gray-100">
          {typeScale.map((type) => (
            <li key={type.name} className="py-3">
              <p className={type.className}>회식날 오늘 저녁 7시에 만나요</p>
              <p className="mt-1 text-caption text-gray-500">
                {type.name} · {type.spec}
              </p>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="모서리">
        <ul className="flex flex-wrap gap-3">
          {radii.map((radius) => (
            <li key={radius.name} className="flex flex-col items-center gap-1">
              <span className={`block size-16 bg-primary-50 ${radius.className}`} />
              <span className="text-caption text-gray-500">
                {radius.name} {radius.value}
              </span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="버튼">
        <div className="flex flex-col gap-3">
          {/* CTA 56px */}
          <button
            type="button"
            className={`h-14 w-full rounded-xl bg-primary text-heading font-bold text-white shadow-cta active:bg-primary-dark ${press}`}
          >
            회식 만들기
          </button>
          <button
            type="button"
            className={`h-14 w-full rounded-xl bg-primary-50 text-heading font-bold text-primary-dark shadow-cta ${press}`}
          >
            링크 공유하기
          </button>
          <button
            type="button"
            className={`h-14 w-full rounded-xl bg-gray-100 text-heading font-bold text-gray-800 ${press}`}
          >
            나중에 할게요
          </button>
          <button
            type="button"
            disabled
            className={`h-14 w-full rounded-xl bg-gray-200 text-heading font-bold text-gray-400 ${press}`}
          >
            비활성 버튼
          </button>

          {/* 42px 보조 버튼 */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              className={`h-[42px] rounded-md bg-gray-100 text-sub font-bold text-gray-600 ${press}`}
            >
              취소
            </button>
            <button
              type="button"
              className={`h-[42px] rounded-md bg-primary text-sub font-bold text-white ${press}`}
            >
              확인
            </button>
          </div>

          {/* 위험 버튼 */}
          <button
            type="button"
            className={`h-[52px] w-full rounded-lg bg-red-light text-body font-bold text-red ${press}`}
          >
            회식 삭제
          </button>

          {/* 작은 버튼 · 칩 */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className={`h-8 rounded-sm bg-primary-50 px-3 text-caption font-bold text-primary-dark ${press}`}
            >
              수정
            </button>
            <button
              type="button"
              className={`h-8 rounded-sm bg-gray-100 px-3 text-caption font-bold text-gray-700 ${press}`}
            >
              복사
            </button>
            <button
              type="button"
              className={`h-9 rounded-pill bg-gray-100 px-3.5 text-label font-bold text-gray-700 ${press}`}
            >
              강남역
            </button>
            <button
              type="button"
              className={`h-7 rounded-pill bg-primary px-3 text-caption font-bold text-white ${press}`}
            >
              선택됨
            </button>
          </div>
        </div>
      </Section>

      <Section title="리스트 항목">
        <div className="-mx-6">
          {[
            { title: "강남역 고깃집", sub: "도보 5분 · 1인 3.2만원", right: "확정" },
            { title: "2차 노래방", sub: "도보 2분", right: "투표 중" },
          ].map((item) => (
            <button
              key={item.title}
              type="button"
              className="flex min-h-16 w-full items-center gap-3.5 px-6 py-3 text-left active:bg-gray-50"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-md bg-category-meat text-heading">
                🥩
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-body font-bold">{item.title}</span>
                <span className="mt-px block text-caption text-gray-500">{item.sub}</span>
              </span>
              <span className="text-sub whitespace-nowrap text-gray-600">{item.right}</span>
            </button>
          ))}
        </div>
      </Section>
    </main>
  );
}
