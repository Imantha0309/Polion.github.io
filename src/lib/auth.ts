import type { AuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { findUserByEmail } from "@/services/userService";

export const authOptions: AuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: {},
        password: {},
      },
      authorize(credentials) {
        const email = credentials?.email;
        const password = credentials?.password;
        if (typeof email !== "string" || typeof password !== "string") {
          return null;
        }
        return authenticateUser(email, password);
      },
    }),
  ],
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
};

/**
 * Credential sign-in placeholder. Replace with real password
 * verification once a user has registered via the database layer.
 */
async function authenticateUser(
  email: string,
  _password: string
): Promise<{ id: string; name: string | null; email: string } | null> {
  const user = await findUserByEmail(email);
  if (!user) {
    return null;
  }
  return { id: user.id, name: user.name, email: user.email };
}
