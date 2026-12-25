-- New accounts have no Firebase account behind them.
ALTER TABLE "User" ALTER COLUMN "firebaseId" DROP NOT NULL;
ALTER TABLE "User" ADD COLUMN "firebaseSessionsClosed" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "FirebaseTrade" (
    "userId" TEXT NOT NULL,
    "authTime" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FirebaseTrade_pkey" PRIMARY KEY ("userId","authTime")
);

-- AddForeignKey
ALTER TABLE "FirebaseTrade" ADD CONSTRAINT "FirebaseTrade_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- When sign-in moved off Firebase, in epoch seconds. Only Firebase sessions from before it can be traded.
INSERT INTO "AppConfig" ("key", "value", "updatedAt")
VALUES ('firebase-cutover', to_jsonb(floor(extract(epoch FROM now()))::bigint), now() AT TIME ZONE 'UTC')
ON CONFLICT ("key") DO NOTHING;
