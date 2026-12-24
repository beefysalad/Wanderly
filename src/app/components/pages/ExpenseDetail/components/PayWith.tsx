"use client";

import { Copy, Download, QrCode } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { downloadImage } from "@/src/lib/utils/downloadImage";
import { copyToClipboard } from "@/src/lib/utils/clipboard";
import type { Expense } from "@/src/shared/types";
import { BottomSheet } from "../../../shared/Kit/BottomSheet";
import { Btn } from "../../../shared/Kit/Button";
import { cssVars } from "../../../shared/Kit/cssVars";
import { PAYMENT_METHODS } from "../expenseDetailView";

/** How to pay the payer: method, account details to copy, and their QR code. */
export function PayWith({ expense, heading }: { expense: Expense; heading: string }) {
  const [showQr, setShowQr] = useState(false);
  const method = PAYMENT_METHODS[expense.paymentMethod ?? ""];
  if (!method) return null;

  const { accountName, accountNumber, bankName, qrImage } = expense;
  const holder = [accountName, bankName].filter(Boolean).join(", ");
  const Icon = method.icon;

  const copyNumber = async () => {
    if (accountNumber && (await copyToClipboard(accountNumber))) toast.success("Copied");
    else toast.error("Couldn't copy that");
  };

  const download = async () => {
    const name = expense.description.replace(/\s+/g, "-").toLowerCase();
    if (qrImage && !(await downloadImage(qrImage, `payment-qr-${name}.png`))) {
      toast.error("Couldn't download the QR code");
    }
  };

  return (
    <div className='paywith'>
      <h3>{heading}</h3>
      <div className='erow'>
        <span className='ci' style={cssVars({ c: "#fbbf24" })}>
          <Icon className='ic' />
        </span>
        <span className='et'>
          <strong>{method.label}</strong>
          {holder ? <small>{holder}</small> : null}
          {accountNumber ? <small>{accountNumber}</small> : null}
          {holder || accountNumber ? null : (
            <small>{expense.paymentMethod === "cash" ? "Hand it over in person" : "No details added"}</small>
          )}
        </span>
        {accountNumber ? (
          <Btn small tone='line' icon={Copy} onClick={copyNumber}>
            Copy number
          </Btn>
        ) : null}
      </div>
      {qrImage ? (
        <>
          <button type='button' className='qr' onClick={() => setShowQr(true)}>
            <QrCode className='ic' />
            <span>Show the QR code</span>
          </button>
          <BottomSheet open={showQr} onClose={() => setShowQr(false)} label='Payment QR code'>
            <div className='paper-qr'>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={qrImage} alt='Payment QR code' />
            </div>
            <div className='row end'>
              <Btn tone='line' onClick={() => setShowQr(false)}>
                Close
              </Btn>
              <Btn icon={Download} onClick={download}>
                Download
              </Btn>
            </div>
          </BottomSheet>
        </>
      ) : null}
    </div>
  );
}
