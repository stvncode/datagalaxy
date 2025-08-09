import * as A from "fp-ts/Array"
import { pipe } from "fp-ts/function"
import { match } from "ts-pattern"

export const prettyPrintHtml = (html: string): string => {
  return match(html)
    .with("", () => "")
    .otherwise((htmlStr) => {
      const tokens = htmlStr.replace(/></g, ">\n<").split("\n")
      let indent = 0

      return pipe(
        tokens,
        A.map((token) => {
          const trimmed = token.trim()
          const isClosing = /^<\//.test(trimmed)
          const isSelfClosing = /\/>$/.test(trimmed)
          const hasInlineClose = trimmed.includes("</")
          const isOpening = /^<[^/!][^>]*>$/.test(trimmed) && !isSelfClosing && !hasInlineClose

          if (isClosing) indent = Math.max(0, indent - 1)
          const line = `${"  ".repeat(indent)}${trimmed}`
          if (isOpening) indent++

          return line
        }),
        A.reduce("", (acc, line) => (acc ? `${acc}\n${line}` : line))
      )
    })
}

export const getCellColor = (value: number, max: number): string =>
  match(value)
    .with(0, () => "bg-gray-50")
    .otherwise((v) => {
      const intensity = (v / max) * 100

      return match(intensity)
        .when(
          (i) => i <= 25,
          () => "bg-indigo-100 text-indigo-900"
        )
        .when(
          (i) => i <= 50,
          () => "bg-indigo-200 text-indigo-900"
        )
        .when(
          (i) => i <= 75,
          () => "bg-indigo-300 text-indigo-900"
        )
        .otherwise(() => "bg-indigo-500 text-white")
    })
