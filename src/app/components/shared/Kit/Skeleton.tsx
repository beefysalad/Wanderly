/** The breathing outline of a page while its data loads. */
export function Skeleton({ label = "Loading" }: { label?: string }) {
  return (
    <div className='sk' role='status'>
      <span className='vh'>{label}</span>
      <i className='a' />
      <div>
        <i />
        <i />
        <i />
      </div>
      <i className='b' />
      <i className='b' />
      <i className='b' />
    </div>
  );
}
