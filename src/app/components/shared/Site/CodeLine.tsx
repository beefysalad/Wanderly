import { stagger } from "./stagger";

/** The sample group code, one tile per character. */
export function CodeLine() {
  return (
    <div className='codeline'>
      {[..."7XK2QD"].map((char, index) => (
        <b key={index} data-in='scale' style={stagger(index)}>
          {char}
        </b>
      ))}
    </div>
  );
}
