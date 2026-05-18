/**
 * NEW FILE — Auth helper
 *
 * Extracts userId from the request.
 * Currently uses a header-based approach (x-user-id) so the app works
 * without a full auth provider. When you add NextAuth / Clerk / Auth0,
 * replace the body of getUserId() — all services will automatically
 * benefit without any other changes.
 *
 * The frontend should send:  headers: { "x-user-id": "<userId>" }
 * For demo/dev, a fallback "demo-user" is used so existing pages keep working.
 */
import { AppError } from "./errors";

const DEMO_USER_ID = "demo-user";
const AUTH_REQUIRED = process.env.AUTH_REQUIRED === "true";

/**
 * Returns the userId from the request.
 * Throws AppError.unauthorized() if AUTH_REQUIRED=true and no userId found.
 */
export function getUserId(request: Request): string {
  const userId =
    request.headers.get("x-user-id") ||
    request.headers.get("x-clerk-user-id") ||
    request.headers.get("x-auth-user-id");

  if (!userId) {
    if (AUTH_REQUIRED) {
      throw AppError.unauthorized("User authentication is required.");
    }
    // Dev/demo fallback — keeps existing frontend working without auth
    return DEMO_USER_ID;
  }

  // Basic sanitization — userId must be alphanumeric + hyphens/underscores
  if (!/^[\w\-]{1,128}$/.test(userId)) {
    throw AppError.unauthorized("Invalid user identifier.");
  }

  return userId;
}

/**
 * Asserts that a resource belongs to the requesting user.
 * Call this after fetching a document to prevent cross-user access.
 */
export function assertOwnership(
  resourceUserId: string,
  requestingUserId: string,
  resourceName = "Resource"
): void {
  if (resourceUserId !== requestingUserId) {
    throw AppError.forbidden(`${resourceName} does not belong to this user.`);
  }
}
