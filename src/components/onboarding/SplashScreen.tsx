import Image from "next/image";

import logo from "@/assets/images/logo.svg";
import characterCoderLee from "@/assets/images/splash/character-coder-lee.png";
import characterGeumson from "@/assets/images/splash/character-geumson.png";
import characterGildong from "@/assets/images/splash/character-gildong.svg";

// 반짝이 위치 (Figma 01-01 기준, 히어로 영역 왼쪽 위가 0,0)
const sparkles = [
  { left: 55.8, top: 9.8, size: 18 },
  { left: 329.5, top: 64.3, size: 18 },
  { left: 92.3, top: 255, size: 12 },
  { left: 307.3, top: 282.2, size: 13 },
];

interface SplashScreenProps {
  /** true가 되면 0.8초 동안 서서히 사라진다 */
  leaving: boolean;
  /** 스플래시를 터치하면 바로 넘긴다 */
  onSkip: () => void;
}

/**
 * 온보딩 위에 덮여 있다가 사라지는 스플래시 화면.
 * 타이머와 이동은 부모(Onboarding)가 관리한다.
 */
export default function SplashScreen({ leaving, onSkip }: SplashScreenProps) {
  return (
    <div
      onClick={onSkip}
      aria-hidden={leaving}
      className={`absolute inset-0 z-30 flex flex-col overflow-hidden bg-primary transition-opacity duration-800 ease-in-out ${
        leaving ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      {/* 로고 영역 */}
      <section className="flex flex-1 items-center justify-center pb-6">
        <div className="relative h-[305px] w-[390px] shrink-0">
          {sparkles.map((sparkle) => (
            <span
              key={`${sparkle.left}-${sparkle.top}`}
              aria-hidden
              className="absolute -translate-x-1/2 leading-[1.5] text-white/45"
              style={{ left: sparkle.left, top: sparkle.top, fontSize: sparkle.size }}
            >
              ✦
            </span>
          ))}

          <div className="flex flex-col items-center pt-[85px] text-center text-white">
            <h1>
              <Image src={logo} alt="회식날" preload />
            </h1>
            <p className="mt-[18px] text-[18px] leading-[1.5] font-bold opacity-92">
              회식, 링크 하나로 정해요
            </p>
            <p className="mt-[3px] text-[14.5px] leading-[1.5] opacity-70">
              직장인을 위한 회식 조율 서비스
            </p>
          </div>
        </div>
      </section>

      {/* 캐릭터 + 하단 시트 */}
      <section className="relative h-[281px] shrink-0">
        <div className="absolute inset-x-0 top-[118px] bottom-0 rounded-t-[32px] bg-white" />

        {/* 390px 디자인 박스를 가운데 두고, 좁은 화면에서는 양옆이 같이 잘리게 한다 */}
        <div className="absolute top-0 left-1/2 h-full w-[390px] -translate-x-1/2">
          <Image
            src={characterGildong}
            alt=""
            preload
            className="absolute top-[17px] left-[-1px] h-[186.87px] w-[136.03px] max-w-none"
          />
          <Image
            src={characterCoderLee}
            alt=""
            sizes="190px"
            preload
            className="absolute top-0 left-[101px] h-[178px] w-[189.44px] drop-shadow-[0_6px_20px_rgba(40,20,120,0.12)]"
          />
          <Image
            src={characterGeumson}
            alt=""
            sizes="91px"
            preload
            className="absolute top-[28px] left-[280.4px] h-[150px] w-[90.34px] drop-shadow-[0_6px_20px_rgba(40,20,120,0.12)]"
          />

          <div className="absolute inset-x-0 top-[190.9px] text-center">
            <p className="text-[21.5px] leading-[1.5] font-bold tracking-[-0.54px] text-gray-900">
              회식 준비, 저희가 도와드릴게요
            </p>
            <p className="text-label text-gray-600">일정, 장소, 막차, 길안내까지 한 번에</p>
          </div>
        </div>
      </section>
    </div>
  );
}
