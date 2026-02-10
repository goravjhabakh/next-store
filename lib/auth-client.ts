import { createAuthClient } from "better-auth/client"

const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_BASE_URL,
  basePath: "/api/auth"
})

export const { signIn, signUp, signOut, useSession } = authClient
