import { DayPicker } from "react-day-picker";
import "react-day-picker/style.css";

type Props = {
  selected?: Date;
  month: Date;
  onMonthChange: (month: Date) => void;
  onSelect: (date: Date | undefined) => void;
};

const START = new Date(1900, 0);
const END = new Date();

export function Calendar({ selected, month, onMonthChange, onSelect }: Props) {
  return (
    <DayPicker
      mode="single"
      selected={selected}
      onSelect={onSelect}
      month={month}
      onMonthChange={onMonthChange}
      captionLayout="dropdown"
      startMonth={START}
      endMonth={END}
      weekStartsOn={1}
      showOutsideDays={false}
      className="wuxing-cal"
    />
  );
}
