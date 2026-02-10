"use client"

import { signIn } from "@/lib/auth-client"

const Home = () => {
  const handleLogin = async () => {
    await signIn.social({
      provider: "google"
    })
  }

  return (
    <div className="flex h-screen items-center justify-center">
      <button
        className="rounded-md bg-blue-500 px-4 py-2 text-white"
        onClick={() => handleLogin()}
      >
        Login
      </button>
    </div>
  )
}
export default Home
