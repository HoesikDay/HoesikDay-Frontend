import LoadError from "@/components/common/LoadError";
import { LoadingScreen } from "@/components/common/LoadingCharacter";
import PageHeader from "@/components/common/PageHeader";

/** 내 정보 불러오는 중 (회식방 여는 중과 같은 화면, Figma 12-02B) */
export function ProfileLoading() {
  return (
    <LoadingScreen
      title="내 정보 불러오는 중"
      description="집 주소와 못 먹는 음식을 챙기고 있어요"
    />
  );
}

/** 내 정보를 못 불러옴: 서버가 준 문구 + 다시 시도 */
export function ProfileError({
  title,
  message,
  onBack,
  onRetry,
}: {
  /** 상단 바 제목 */
  title: string;
  message: string;
  onBack: () => void;
  onRetry: () => void;
}) {
  return (
    <main className="min-h-dvh bg-white">
      <PageHeader onBack={onBack} title={title} />
      <LoadError
        title="내 정보를 불러오지 못했어요"
        message={message}
        onRetry={onRetry}
        className="pt-[42px]"
      />
    </main>
  );
}
