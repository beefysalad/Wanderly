"use client";

import { CircleAlert, CircleCheck, CircleX, Info, LoaderCircle } from "lucide-react";
import { Toaster } from "sonner";

const ICONS = {
  success: <CircleCheck className='size-4' />,
  info: <Info className='size-4' />,
  warning: <CircleAlert className='size-4' />,
  error: <CircleX className='size-4' />,
  loading: <LoaderCircle className='size-4 animate-spin' />,
};

/** Where every `toast` appears: small cards coloured by what happened. */
export function AppToaster() {
  return <Toaster theme='light' position='bottom-right' richColors icons={ICONS} />;
}
