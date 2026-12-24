import { stagger } from "../../shared/Site/stagger";

const ROWS = [
  ["Your share", "₱4,180"],
  ["Hostel, MJ", "₱8,000"],
  ["Island boat, RC", "₱6,000"],
];

export function TripTab() {
  return (
    <div className='mock'>
      <h3>Trip total</h3>
      <div className='big gold total' data-count='20900' data-pre='₱'>
        ₱20,900
      </div>
      {ROWS.map(([what, amount], index) => (
        <div key={what} className='item' data-in='up' style={stagger(index)}>
          {what}
          <b className='amount'>{amount}</b>
        </div>
      ))}
    </div>
  );
}
