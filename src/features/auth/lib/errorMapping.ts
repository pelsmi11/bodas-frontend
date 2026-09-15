/**
 * Neutral, provider-agnostic error mapping for Cognito auth shapes.
 * Cognito may reveal limited facts (duplicate email on SignUp — documented
 * limitation, canonical record research.md §A); messages stay neutral.
 */
export function mapAuthError(cause: unknown): string {
  const name = (cause as { name?: string })?.name ?? "";
  switch (name) {
    case "NotAuthorizedException":
      return "Correo o contraseña incorrectos.";
    case "UserNotFoundException":
      return "No encontramos una cuenta con esos datos.";
    case "UserNotConfirmedException":
      return "Tu correo aún no está confirmado. Revisa el código de confirmación.";
    case "PasswordResetRequiredException":
      return "Debes restablecer tu contraseña para continuar.";
    case "TooManyRequestsException":
    case "LimitExceededException":
      return "Demasiados intentos. Espera un momento y vuelve a intentar.";
    default:
      return "No se pudo iniciar sesión. Intenta de nuevo.";
  }
}
