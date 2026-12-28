import { searchAddresses } from "@/lib/locationApi";
import { getToken } from "@/lib/token";
import { getMyInfo } from "@/lib/userApi";

import type { CompanyAddress } from "./types";

/**
 * 내 정보에 저장된 회사 주소. 없거나 못 불러오면 null (직접 검색하면 된다).
 * 내 정보에는 동·건물 이름이 없어서, 같은 주소를 한 번 검색해 채운다
 */
export async function fetchSavedOffice(): Promise<CompanyAddress | null> {
  if (!getToken()) return null;
  try {
    const { officeRoadAddress, officeAddressKey } = await getMyInfo();
    if (!officeRoadAddress || !officeAddressKey) return null;
    const { addresses } = await searchAddresses(officeRoadAddress);
    return addresses.find((address) => address.addressKey === officeAddressKey) ?? null;
  } catch {
    return null;
  }
}
