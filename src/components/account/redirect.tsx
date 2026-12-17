"use client"

import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { PageSkeleton } from "./require-auth"

export function Redirect({ to }: { to: string }) {
  const router = useRouter()
  useEffect(() => router.replace(to), [router, to])
  return <PageSkeleton />
}
