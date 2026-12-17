/** Estado vacío del checkout (carrito vacío o pedido no encontrado). */

import { ShoppingBasket } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export function EmptyCheckout() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-3 px-4 py-16 text-center sm:px-6">
      <span className="flex size-14 items-center justify-center rounded-full bg-accent text-primary">
        <ShoppingBasket className="size-7" aria-hidden />
      </span>
      <h1 className="text-headline-md">Tu canasta está vacía</h1>
      <p className="text-body-md text-muted-foreground">Agrega frutas y verduras del catálogo semanal para continuar.</p>
      <Button asChild>
        <Link href="/">Ir al catálogo</Link>
      </Button>
    </div>
  )
}
