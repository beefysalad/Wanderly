import { stagger } from "../../shared/Site/stagger";

const FIRST_DAY = 9;
const DATES = Array.from({ length: 14 }, (_, index) => FIRST_DAY + index);
const onTrip = (date: number) => date >= 12 && date <= 15;

export function TripCalendar() {
  return (
    <div className='mock'>
      <h3>March 2026</h3>
      <div className='cal'>
        {[..."MTWTFSS"].map((day, index) => (
          <span key={index}>{day}</span>
        ))}
        {DATES.map((date, index) => (
          <b key={date} data-in='scale' style={stagger(index)} className={onTrip(date) ? "on2" : undefined}>
            {date}
          </b>
        ))}
      </div>
      <p>4 days, 12 activities</p>
    </div>
  );
}
