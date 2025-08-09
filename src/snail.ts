import * as A from "fp-ts/Array"
import { pipe } from "fp-ts/function"
import { match } from "ts-pattern"

export const generateSnailMatrix = (n: number): number[][] =>
  match(n)
    .with(0, () => [])
    .when(
      (n) => !Number.isInteger(n),
      () => {
        throw new Error("n must be an integer")
      }
    )
    .when(
      (n) => n < 0,
      () => {
        throw new Error("n must be positive")
      }
    )
    .otherwise((size) => {
      const matrix: number[][] = pipe(A.makeBy(size, () => A.makeBy(size, () => 0)))

      let num = 1
      let top = 0
      let bottom = size - 1
      let left = 0
      let right = size - 1

      while (num <= size * size) {
        for (let i = left; i <= right; i++) matrix[top][i] = num++
        top++
        for (let i = top; i <= bottom; i++) matrix[i][right] = num++
        right--
        for (let i = right; i >= left; i--) matrix[bottom][i] = num++
        bottom--
        for (let i = bottom; i >= top; i--) matrix[i][left] = num++
        left++
      }

      return matrix
    })

export const matrixToHTML = (matrix: number[][]): string => {
  return match(matrix)
    .with([], () => "")
    .otherwise(
      (m) =>
        "<table border=1>" +
        m.map((row) => "<tr>" + row.map((cell) => `<td>${cell}</td>`).join("") + "</tr>").join("") +
        "</table>"
    )
}

export const renderSnailHTML = (n: number): string => {
  return match(n)
    .when(
      (n) => !Number.isInteger(n),
      () => {
        throw new Error("n must be an integer")
      }
    )
    .when(
      (n) => n < 0,
      () => {
        throw new Error("n must be positive")
      }
    )
    .with(0, () => "")
    .otherwise((size) => matrixToHTML(generateSnailMatrix(size)))
}
