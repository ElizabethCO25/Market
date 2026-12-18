import { describe, expect, it } from "vitest"
import { createUnsubscribeToken, verifyUnsubscribeToken } from "../unsubscribe-token"

const id = "0ae381ab-cfd5-4253-9cd0-bbccaebeaa6b"

describe("token de baja de correos", () => {
  it("verifica un token propio", () => {
    expect(verifyUnsubscribeToken(createUnsubscribeToken(id, "s3cr3t"), "s3cr3t")).toBe(id)
  })
  it("rechaza otra firma, otro secreto o un id cambiado", () => {
    const token = createUnsubscribeToken(id, "s3cr3t")
    expect(verifyUnsubscribeToken(token, "otro")).toBeNull()
    expect(verifyUnsubscribeToken(token.replace(id, "1ae381ab-cfd5-4253-9cd0-bbccaebeaa6b"), "s3cr3t")).toBeNull()
    expect(verifyUnsubscribeToken(`${id}.xxx`, "s3cr3t")).toBeNull()
    expect(verifyUnsubscribeToken("basura", "s3cr3t")).toBeNull()
  })
  it("sin secreto no valida nada", () => {
    expect(verifyUnsubscribeToken(createUnsubscribeToken(id, "s3cr3t"), "")).toBeNull()
  })
})
