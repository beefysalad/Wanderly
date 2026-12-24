/** The S M T W T F S row above a month. */
export function WeekdayLetters() {
  return (
    <div className='dow' aria-hidden='true'>
      {[..."SMTWTFS"].map((letter, index) => (
        <span key={index}>{letter}</span>
      ))}
    </div>
  );
}
