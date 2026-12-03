import Image from "next/image";

import userCircle from "@/assets/icons/user-circle.svg";
import logo from "@/assets/images/logo-color.svg";

/** 홈 상단 바: 왼쪽 로고, 오른쪽 내 정보 아이콘. 스크롤해도 위에 붙어 있다 */
export default function HomeHeader() {
  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between bg-white/96 pt-1.5 pr-[25px] pl-[22px] backdrop-blur-[10px]">
      <h1>
        <Image src={logo} alt="회식날" priority draggable={false} />
      </h1>
      {/* TODO: 내 정보 화면이 생기면 연결 */}
      <button type="button" aria-label="내 정보">
        <Image src={userCircle} alt="" draggable={false} />
      </button>
    </header>
  );
}
