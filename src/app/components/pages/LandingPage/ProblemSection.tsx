import { cn } from "@/src/lib/utils";
import { stagger } from "../../shared/Site/stagger";
import { MaskTitle } from "../../shared/Site/text";

const QUESTIONS = [
  { ask: "what time do we land again?", answer: "1:10 PM", detail: "Day one, then the van to the hostel", tone: "k-amber" },
  { ask: "when's the boat??", answer: "9:00 AM", detail: "Day two, pickup at 6:30", tone: "k-blue" },
  { ask: "who paid for the van", answer: "MJ, ₱4,500", detail: "Split five ways, ₱900 each", tone: "k-paper" },
];

/** What every group chat keeps asking, each with the answer Wanderly already has. */
export function ProblemSection() {
  return (
    <section id='say'>
      <div className='wrap'>
        <div className='top'>
          <MaskTitle>Stop scrolling up to find the plan.</MaskTitle>
          <p className='lead' data-in='up'>
            Wanderly keeps the dates, the bookings and who paid behind one link.
          </p>
        </div>
        <div className='asks'>
          {QUESTIONS.map(({ ask, answer, detail, tone }, index) => (
            <article key={ask} className={cn("ask", tone)} data-in='up' style={stagger(index)}>
              <p className='bub'>{ask}</p>
              <div>
                <h3>{answer}</h3>
                <p>{detail}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
