import { Amplify } from "aws-amplify";

/**
 * Public, non-secret Cognito configuration (same values ship with the SPA).
 * Owned by the persistent BodasIdentityStack (exports in shared-configuration).
 */
const userPoolId = import.meta.env.VITE_COGNITO_USER_POOL_ID;
const userPoolClientId = import.meta.env.VITE_COGNITO_USER_POOL_CLIENT_ID;

let configured = false;

export function ensureAmplifyConfigured(): void {
  if (configured) return;
  Amplify.configure({
    Auth: {
      Cognito: {
        userPoolId,
        userPoolClientId,
        loginWith: { email: true },
        signUpVerificationMethod: "code",
      },
    },
  });
  configured = true;
}
