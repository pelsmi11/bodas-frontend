import {
  confirmResetPassword,
  confirmSignUp,
  fetchAuthSession,
  resendSignUpCode,
  resetPassword,
  signIn,
  signOut,
  signUp,
} from "aws-amplify/auth";

import { ensureAmplifyConfigured } from "./cognito";

/**
 * Thin Amplify Auth v6 client wrapper. Token storage/refresh/removal is owned
 * by Amplify's token provider — tokens NEVER enter Zustand.
 * Password recovery uses resetPassword/confirmResetPassword (NOT the legacy
 * forgotPassword APIs).
 */

export async function signUpGuest(email: string, password: string): Promise<void> {
  ensureAmplifyConfigured();
  await signUp({ username: email, password, options: { userAttributes: { email } } });
}

export async function confirmEmail(email: string, code: string): Promise<void> {
  ensureAmplifyConfigured();
  await confirmSignUp({ username: email, confirmationCode: code });
}

export async function resendCode(email: string): Promise<void> {
  ensureAmplifyConfigured();
  await resendSignUpCode({ username: email });
}

export async function signInWithPassword(email: string, password: string): Promise<void> {
  ensureAmplifyConfigured();
  await signIn({ username: email, password });
}

export async function requestPasswordReset(email: string): Promise<void> {
  ensureAmplifyConfigured();
  await resetPassword({ username: email });
}

export async function confirmPasswordReset(email: string, code: string, newPassword: string): Promise<void> {
  ensureAmplifyConfigured();
  await confirmResetPassword({ username: email, confirmationCode: code, newPassword });
}

export async function logout(): Promise<void> {
  ensureAmplifyConfigured();
  await signOut();
}

/** Returns the current Cognito Access Token, refreshing if expired. */
export async function getAccessToken(): Promise<string | undefined> {
  ensureAmplifyConfigured();
  const session = await fetchAuthSession();
  return session.tokens?.accessToken?.toString();
}

/** Renewal-first refresh: returns the new access token or throws on failure. */
export async function forceTokenRefresh(): Promise<string | undefined> {
  ensureAmplifyConfigured();
  const session = await fetchAuthSession({ forceRefresh: true });
  return session.tokens?.accessToken?.toString();
}
