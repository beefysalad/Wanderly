/** Saves a blob as a file through a temporary link. */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/** A trip name with anything but letters and digits replaced, safe to use in a file name. */
export function safeFileName(name: string): string {
  return name.replace(/[^a-z0-9]/gi, "_");
}
