import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

/** tailwind-merge debe conocer los tamaños tipográficos propios para no confundirlos con colores. */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [
        {
          text: [
            "display-lg",
            "display-sm",
            "headline-lg",
            "headline-md",
            "title-md",
            "body-md",
            "body-sm",
            "label-lg",
            "label-sm",
          ],
        },
      ],
      shadow: [{ shadow: ["card"] }],
    },
  },
})

/** Une clases de Tailwind resolviendo conflictos (convención de shadcn/ui). */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
