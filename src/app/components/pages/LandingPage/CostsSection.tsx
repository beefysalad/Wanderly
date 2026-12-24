import { stagger } from "../../shared/Site/stagger";
import { MaskTitle } from "../../shared/Site/text";

const BILLS = [
  ["Hostel, paid by MJ", "₱8,000"],
  ["Island boat, paid by RC", "₱6,000"],
  ["Van, paid by MJ", "₱4,500"],
  ["Lunch, paid by Ana", "₱2,400"],
];
const PEOPLE = ["MJ", "RC", "Ana", "Leo", "You"];
const DEBTS = [
  ["MJ", "₱2,500"],
  ["RC", "₱1,200"],
  ["Ana", "₱480"],
];

/** Log it, split it, settle it: three cards that stack as they are scrolled past. */
export function CostsSection() {
  return (
    <section id='costs'>
      <div className='wrap'>
        <MaskTitle>Split it before it gets awkward.</MaskTitle>
        <article className='card c1' style={stagger(0)}>
          <div>
            <h3>Log it</h3>
            <p>Whoever pays adds it. Ten seconds at the counter, not an evening with a spreadsheet.</p>
          </div>
          <div>
            <div className='big' data-count='20900' data-pre='₱'>
              ₱20,900
            </div>
            <div className='led'>
              {BILLS.map(([what, amount]) => (
                <div key={what}>
                  <span>{what}</span>
                  <span>{amount}</span>
                </div>
              ))}
            </div>
          </div>
        </article>
        <article className='card c2' style={stagger(1)}>
          <div>
            <h3>Split it</h3>
            <p>Five people, equal shares. Or set your own amounts when someone skipped the boat.</p>
          </div>
          <div className='bars'>
            {PEOPLE.map((person, index) => (
              <div key={person} data-in='bar' style={stagger(index)}>
                <span>{person}</span>
                <span>₱4,180</span>
              </div>
            ))}
          </div>
        </article>
        <article className='card c3' style={stagger(2)}>
          <div>
            <h3>Settle it</h3>
            <p>See exactly who you owe, scan their GCash or Maya QR, mark it paid. Done before the flight home.</p>
          </div>
          <div>
            {DEBTS.map(([person, amount], index) => (
              <div key={person} className='pay' data-in='up' style={stagger(index)}>
                You owe {person}
                <span>{amount}</span>
              </div>
            ))}
          </div>
        </article>
      </div>
    </section>
  );
}
