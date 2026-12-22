import NextAuth from "next-auth";

/**
 * Authentication scaffold (next-auth v5).
 * Providers can be added later without changing the public site.
 * The bookshop pages are public and do not require sign in.
 */
export const { handlers, auth } = NextAuth({
  providers: [],
  pages: {
    signIn: "/[locale]/contact",
  },
});
