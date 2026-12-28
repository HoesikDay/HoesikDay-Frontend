import AddPlaceSheet from "@/components/create-meeting/sheets/AddPlaceSheet";
import type { Place } from "@/components/create-meeting/types";
import DietSheet from "@/components/profile/sheets/DietSheet";
import HomeSheet from "@/components/profile/sheets/HomeSheet";
import type { Address } from "@/types/location";
import type { Profile } from "@/types/profile";

import OfficeAddressSheet from "./settings/sheets/OfficeAddressSheet";
import ConfirmSheet from "./sheets/ConfirmSheet";
import DateWheelSheet from "./sheets/DateWheelSheet";
import type { Room } from "./types";

export type RoomSheetName = "home" | "office" | "diet" | "date" | "place" | "confirm";

/** 회식방에서 여는 시트 (한 번에 하나). 저장 결과에 따라 닫는 일은 회식방 화면이 한다 */
export default function RoomSheets({
  sheet,
  room,
  onClose,
  onSaveHomeOrDiet,
  onSaveOffice,
  onAddDate,
  onAddPlace,
  onConfirm,
}: {
  sheet: RoomSheetName | null;
  room: Room;
  onClose: () => void;
  onSaveHomeOrDiet: (patch: Partial<Pick<Profile, "home" | "dislikes" | "customDislike">>) => void;
  onSaveOffice: (office: Address) => void;
  onAddDate: (date: string) => void;
  onAddPlace: (place: Place) => void;
  onConfirm: (dateId: string, placeId: string) => void;
}) {
  const profile = room.myProfile;
  switch (sheet) {
    case "home":
      return (
        <HomeSheet
          initial={profile.home}
          onClose={onClose}
          onConfirm={(home) => onSaveHomeOrDiet({ home })}
        />
      );
    case "office":
      return (
        <OfficeAddressSheet
          title="출발 회사"
          currentKey={room.office.addressKey || null}
          onClose={onClose}
          onSelect={onSaveOffice}
        />
      );
    case "diet":
      return (
        <DietSheet
          initial={{ dislikes: profile.dislikes, customDislike: profile.customDislike }}
          onClose={onClose}
          onConfirm={(diet) => onSaveHomeOrDiet(diet)}
        />
      );
    case "date":
      return (
        <DateWheelSheet
          existing={room.dates.map((date) => date.date)}
          onClose={onClose}
          onAdd={onAddDate}
        />
      );
    case "place":
      return (
        <AddPlaceSheet
          officeAddressKey={room.office.addressKey}
          added={room.places.map((candidate) => candidate.place)}
          onClose={onClose}
          onAdd={onAddPlace}
        />
      );
    case "confirm":
      return <ConfirmSheet room={room} onClose={onClose} onConfirm={onConfirm} />;
    default:
      return null;
  }
}
