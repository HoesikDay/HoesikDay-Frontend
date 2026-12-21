import TimeWheelSheet from "@/components/create-meeting/sheets/TimeWheelSheet";
import type { Address } from "@/types/location";

import type { Room } from "../types";
import type { RoomSettingsChange } from "./settingsActions";
import BudgetSheet from "./sheets/BudgetSheet";
import DurationSheet from "./sheets/DurationSheet";
import OfficeAddressSheet from "./sheets/OfficeAddressSheet";
import RoomNameSheet from "./sheets/RoomNameSheet";

export type SettingsSheetName = "name" | "office" | "time" | "duration" | "budget";

/** 회식 설정에서 여는 시트 (한 번에 하나). 저장·닫기는 회식 설정 화면이 한다 */
export default function SettingsSheets({
  sheet,
  room,
  officeKey,
  onClose,
  onUpdate,
  onSelectOffice,
}: {
  sheet: SettingsSheetName | null;
  room: Room;
  /** 지금 회식 회사의 주소 키 (고른 표시용). 모르면 null */
  officeKey: string | null;
  onClose: () => void;
  onUpdate: (change: RoomSettingsChange) => void;
  onSelectOffice: (address: Address) => void;
}) {
  return (
    <>
      {sheet === "name" && (
        <RoomNameSheet
          initial={room.name}
          onClose={onClose}
          onConfirm={(name) => onUpdate({ name })}
        />
      )}
      {sheet === "office" && (
        <OfficeAddressSheet currentKey={officeKey} onClose={onClose} onSelect={onSelectOffice} />
      )}
      {sheet === "time" && (
        <TimeWheelSheet
          startMinutes={room.startMinutes}
          duration={room.duration}
          onClose={onClose}
          onConfirm={(startMinutes) => onUpdate({ startMinutes })}
        />
      )}
      {sheet === "duration" && (
        <DurationSheet
          startMinutes={room.startMinutes}
          value={room.duration}
          onClose={onClose}
          onSelect={(duration) => onUpdate({ duration })}
        />
      )}
      {sheet === "budget" && (
        <BudgetSheet
          initial={room.budget}
          onClose={onClose}
          onConfirm={(budget) => onUpdate({ budget })}
        />
      )}
    </>
  );
}
