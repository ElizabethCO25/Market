import { describe, expect, it } from "vitest"
import { detectPresentation, getPresentation, unitNoun, unitsWord } from "../presentation"
import { formatQuantity } from "../quantity"

describe("presentaciones de venta", () => {
  it("detecta la presentación guardada", () => {
    expect(detectPresentation("KG", "kg")).toBe("kilo")
    expect(detectPresentation("BOTH", "kg")).toBe("peso-o-unidad")
    expect(detectPresentation("UNIT", "und")).toBe("unidad")
    expect(detectPresentation("UNIT", "atado")).toBe("atado")
    expect(detectPresentation("UNIT", "paq.")).toBe("paquete")
  })

  it("el atado y el paquete se venden como unidad con su etiqueta", () => {
    expect(getPresentation("atado")).toMatchObject({ sellMode: "UNIT", unitShort: "atado" })
    expect(getPresentation("atado").unitLabel(0)).toBe("Por atado")
    expect(getPresentation("paquete").unitLabel(500)).toBe("Paquete de 500 g")
  })

  it("pluraliza la cantidad en la tienda", () => {
    expect(formatQuantity({ mode: "unit", value: 1 }, "atado")).toBe("1 atado")
    expect(formatQuantity({ mode: "unit", value: 3 }, "atado")).toBe("3 atados")
    expect(formatQuantity({ mode: "unit", value: 2 }, "und")).toBe("2 uds")
    expect(formatQuantity({ mode: "unit", value: 2 }, "paq.")).toBe("2 paq.")
    expect(unitNoun("atado", 1)).toBe("atado")
    expect(unitsWord("atado")).toBe("atados")
    expect(unitsWord("und")).toBe("unidades")
  })
})
