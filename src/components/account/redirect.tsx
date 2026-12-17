"use client"

/** Redirección del lado del cliente con esqueleto de carga (sirve también en la vista previa estática, sin servidor). */

import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { PageSkeleton } from "./require-auth"

export function Redirect({ to }: { to: string }) {
  const router = useRouter()
  useEffect(() => router.replace(to), [router, to])
  return <PageSkeleton />
}
