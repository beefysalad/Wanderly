"use client";

import { useState } from "react";

export function SettleDemo() {
  const [settled, setSettled] = useState(false);

  return (
    <div className='mock'>
      <h3>{settled ? "All square with MJ" : "You owe MJ"}</h3>
      <div className='big gold'>{settled ? "₱0" : "₱2,500"}</div>
      <button type='button' className='btn sun' onClick={() => setSettled((current) => !current)}>
        {settled ? "Undo" : "Mark as settled"}
      </button>
    </div>
  );
}
