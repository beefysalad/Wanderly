export function StepHeading({ title, lead }: { title: string; lead?: string }) {
  return (
    <>
      <h1 className='big md' tabIndex={-1}>
        {title}
      </h1>
      {lead ? <p className='lead'>{lead}</p> : null}
    </>
  );
}
