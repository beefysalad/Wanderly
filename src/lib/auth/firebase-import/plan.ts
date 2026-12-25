import { isReservedEmail } from "@/src/app/api/auth/reservedEmails";
import { storedFirebasePassword } from "../firebasePassword";

/** What the import reads from Firebase; `UserRecord` from firebase-admin fits it. */
export interface FirebaseAccount {
  uid: string;
  email?: string;
  emailVerified: boolean;
  disabled: boolean;
  passwordHash?: string;
  passwordSalt?: string;
  metadata: { lastSignInTime?: string | null };
  providerData: { providerId: string; uid: string }[];
}

export interface UserRow {
  id: string;
  email: string;
  firebaseId: string | null;
}

export interface SignInMethod {
  providerId: "credential" | "google";
  accountId: string;
  password: string | null;
}

export interface ImportedUser {
  userId: string;
  email: string;
  emailVerified: boolean;
  disabled: boolean;
  lastLoginAt: Date | null;
  methods: SignInMethod[];
}

export interface ImportPlan {
  users: ImportedUser[];
  /** Each one stops the import until it is sorted out by hand. */
  problems: string[];
  /** Worth knowing, but nobody would lose access. */
  notes: string[];
}

function signInMethods(row: UserRow, account: FirebaseAccount): { methods: SignInMethod[]; problems: string[] } {
  const methods: SignInMethod[] = [];
  const problems: string[] = [];

  for (const { providerId, uid } of account.providerData) {
    if (providerId === "password") {
      if (account.passwordHash && account.passwordSalt) {
        const password = storedFirebasePassword({ hash: account.passwordHash, salt: account.passwordSalt });
        methods.push({ providerId: "credential", accountId: row.id, password });
      } else {
        problems.push("has a password, but Firebase didn't include its hash (check the service account's permissions)");
      }
    } else if (providerId === "google.com") {
      methods.push({ providerId: "google", accountId: uid, password: null });
    } else {
      problems.push(`signs in with ${providerId}, which isn't supported`);
    }
  }

  if (account.providerData.length === 0) problems.push("has no way to sign in");
  return { methods, problems };
}

/** Works out what to copy for every user. Rows are matched by Firebase id, never by email alone. */
export function planImport(rows: UserRow[], accounts: FirebaseAccount[]): ImportPlan {
  const plan: ImportPlan = { users: [], problems: [], notes: [] };
  const accountByUid = new Map(accounts.map((account) => [account.uid, account]));
  const googleOwners = new Map<string, string>();

  for (const row of rows) {
    if (isReservedEmail(row.email)) {
      plan.notes.push(`${row.email}: placeholder account, skipped`);
      continue;
    }

    const account = row.firebaseId ? accountByUid.get(row.firebaseId) : undefined;
    if (!account) {
      plan.problems.push(`${row.email}: no Firebase account with its id`);
      continue;
    }
    if (row.email !== row.email.toLowerCase()) {
      plan.problems.push(`${row.email}: saved with capital letters, so signing in wouldn't find it`);
    }
    if (account.email?.toLowerCase() !== row.email.toLowerCase()) {
      plan.problems.push(`${row.email}: Firebase has a different email, ${account.email ?? "none"}`);
    }

    const { methods, problems } = signInMethods(row, account);
    plan.problems.push(...problems.map((problem) => `${row.email}: ${problem}`));

    for (const { providerId, accountId } of methods) {
      if (providerId !== "google") continue;
      const owner = googleOwners.get(accountId);
      if (owner) plan.problems.push(`${row.email}: shares a Google account with ${owner}`);
      googleOwners.set(accountId, row.email);
    }

    const { lastSignInTime } = account.metadata;
    plan.users.push({
      userId: row.id,
      email: row.email,
      emailVerified: account.emailVerified,
      disabled: account.disabled,
      lastLoginAt: lastSignInTime ? new Date(lastSignInTime) : null,
      methods,
    });
  }

  const knownUids = new Set(rows.map((row) => row.firebaseId));
  for (const account of accounts) {
    if (!knownUids.has(account.uid)) {
      plan.notes.push(`${account.email ?? account.uid}: in Firebase only, never used the app, skipped`);
    }
  }
  return plan;
}
