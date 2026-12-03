import { splitHighlights, type Cheer } from "./cheers";

/** 당겨서 새로고침할 때 화면 위에서 드러나는 영역 높이 (Figma 02-15, 상태바 제외) */
export const CHEERS_PANEL_HEIGHT = 230;

/**
 * "오늘의 건배사" 영역. 홈 내용 뒤에 깔려 있다가
 * 내용을 아래로 당기면 그 틈으로 보인다.
 */
export default function CheersPanel({ cheer, visible }: { cheer: Cheer; visible: boolean }) {
  return (
    <div
      aria-hidden={!visible}
      aria-live="polite"
      style={{ height: CHEERS_PANEL_HEIGHT }}
      className="absolute inset-x-0 top-0 flex flex-col items-center bg-linear-to-b from-[#f3efff] to-[#fbf9ff] pt-[29px] text-center"
    >
      <p className="text-[44px] leading-[1.2]">🍻</p>
      <p className="mt-[18px] text-caption font-bold text-[#8b7cf0]">오늘의 건배사</p>
      <p className="mt-1.5 text-[28px] leading-[42px] font-extrabold tracking-[-0.8px] text-gray-900">
        &quot;{cheer.call}&quot;
      </p>
      <p className="mt-1 text-body font-bold text-gray-800">
        {splitHighlights(cheer.meaning).map((part, index) =>
          part.highlight ? (
            <span key={index} className="text-primary">
              {part.text}
            </span>
          ) : (
            part.text
          ),
        )}
      </p>
      <p className="mt-2.5 text-small text-gray-500">당길 때마다 다른 건배사가 나와요</p>
    </div>
  );
}
