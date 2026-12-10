import { addressDetail, type HomeAddress, type Station } from "@/types/location";

import PickedCard from "./PickedCard";

/** 고른 주소 카드: 도로명 + 동 · 가까운 역(또는 건물 이름) */
export default function AddressCard({
  address,
  nearestStation,
  label,
  onChange,
}: {
  address: HomeAddress;
  /** 집 주소면 가까운 역. 있으면 건물 이름 대신 보여 준다 */
  nearestStation?: Station | null;
  label?: string;
  onChange: () => void;
}) {
  return (
    <PickedCard
      title={address.roadAddress}
      detail={addressDetail(address, nearestStation)}
      label={label}
      onChange={onChange}
    />
  );
}
