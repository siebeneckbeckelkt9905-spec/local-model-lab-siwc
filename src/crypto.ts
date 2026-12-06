import { Dpapi, isPlatformSupported } from "@primno/dpapi";
import type { CredentialEncryption } from "@siwc/local";

/** Windows DPAPI adapter. The encrypted payload is tied to the current Windows user. */
export function createWindowsCredentialEncryption(): CredentialEncryption {
  const available = process.platform === "win32" && isPlatformSupported;
  return {
    id: "windows-dpapi-v1",
    isAvailable: () => available,
    async encrypt(plaintext) {
      if (!available) throw new Error("Windows DPAPI is unavailable.");
      return Dpapi.protectData(Buffer.from(plaintext, "utf8"), null, "CurrentUser");
    },
    async decrypt(ciphertext) {
      if (!available) throw new Error("Windows DPAPI is unavailable.");
      return Buffer.from(Dpapi.unprotectData(Buffer.from(ciphertext), null, "CurrentUser")).toString("utf8");
    },
  };
}
