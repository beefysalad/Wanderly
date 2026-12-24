import { AwsClient } from "aws4fetch";

/** Files get a new random name each time, so a cached copy only outlives a delete, never a change. */
const CACHE_CONTROL = "public, max-age=86400";

interface Bucket {
  client: AwsClient;
  url: string;
}

let bucket: Bucket | null = null;

function getBucket(): Bucket {
  if (bucket) return bucket;

  const { R2_ACCOUNT_ID, R2_BUCKET, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY } = process.env;
  if (!R2_ACCOUNT_ID || !R2_BUCKET || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY) {
    throw new Error("R2 is not configured");
  }

  bucket = {
    client: new AwsClient({
      accessKeyId: R2_ACCESS_KEY_ID,
      secretAccessKey: R2_SECRET_ACCESS_KEY,
      service: "s3",
      region: "auto",
      retries: 2,
    }),
    url: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${R2_BUCKET}`,
  };
  return bucket;
}

/** Saves a file in the image bucket. This module is the only place that talks to R2. */
export async function putImage(key: string, body: Buffer, contentType: string): Promise<void> {
  const { client, url } = getBucket();
  const response = await client.fetch(`${url}/${key}`, {
    method: "PUT",
    body: new Uint8Array(body),
    headers: {
      "Content-Type": contentType,
      // R2 needs it, and Next's own fetch rebuilds the request in a way that loses the length.
      "Content-Length": String(body.byteLength),
      "Cache-Control": CACHE_CONTROL,
    },
  });
  if (!response.ok) throw new Error(`R2 upload failed with status ${response.status}`);
}

/** Deletes a file from the image bucket; one that is already gone is fine. */
export async function deleteImage(key: string): Promise<void> {
  const { client, url } = getBucket();
  const response = await client.fetch(`${url}/${key}`, { method: "DELETE" });
  if (!response.ok && response.status !== 404) throw new Error(`R2 delete failed with status ${response.status}`);
}
