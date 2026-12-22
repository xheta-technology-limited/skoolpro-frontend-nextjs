import {
  UserOctagon,
  UserTag,
  type Icon,
  SecurityUser,
  BookSaved,
  MoneyTick,
  MoneyRemove,
  MoneyTime,
  Money,
} from "iconsax-reactjs";
import type { StatIconKey } from "./slides-data";

export const STAT_ICON_MAP: Record<StatIconKey, Icon> = {
  students: UserOctagon,
  teachers_staff: UserTag,
  parents: SecurityUser,
  classes: BookSaved,
  fees_paid: MoneyTick,
  withdrawal: MoneyRemove,
  fees_expected: MoneyTime,
  fees_balance: Money,
};
