import packageJson from "@/package.json";

const APP_VERSION = packageJson.version;

/** Where people write for help, or to have their account deleted. */
export const CONTACT_EMAIL = "mandal.johnpatrickryan@gmail.com";

export function getEnvironment() {
  const environment = process.env.NEXT_PUBLIC_ENVIRONMENT;
  return environment === "DEV" ? "Development" : "Production";
}

export function isDev() {
  return getEnvironment() === "Development";
}

export function getAppVersion() {
  return `v${APP_VERSION}`;
}
