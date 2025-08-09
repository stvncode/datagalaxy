import { Grid3X3, RotateCcw, Zap } from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { match } from "ts-pattern"
import { generateSnailMatrix, matrixToHTML } from "./snail"
import { getCellColor, prettyPrintHtml } from "./utils"

export const SnailGenerator = () => {
  const [size, setSize] = useState<number>(4)
  const [matrix, setMatrix] = useState<number[][]>([])
  const [isAnimating, setIsAnimating] = useState<boolean>(false)
  const [speedMs, setSpeedMs] = useState<number>(50)
  const [htmlOutput, setHtmlOutput] = useState<string>("")

  const generateMatrix = () => {
    const newMatrix = generateSnailMatrix(size)
    setMatrix(newMatrix)
    setHtmlOutput(matrixToHTML(newMatrix))
  }

  const animateGeneration = async () => {
    setIsAnimating(true)
    setMatrix(Array.from({ length: size }, () => Array.from({ length: size }, () => 0)))

    await new Promise((resolve) => setTimeout(resolve, 200))

    const finalMatrix = generateSnailMatrix(size)
    const positions: Array<[number, number, number]> = []

    let num = 1
    let top = 0,
      bottom = size - 1,
      left = 0,
      right = size - 1

    while (num <= size * size) {
      for (let i = left; i <= right; i++) positions.push([top, i, num++])
      top++
      for (let i = top; i <= bottom; i++) positions.push([i, right, num++])
      right--
      for (let i = right; i >= left; i--) positions.push([bottom, i, num++])
      bottom--
      for (let i = bottom; i >= top; i--) positions.push([i, left, num++])
      left++
    }

    for (let i = 0; i < positions.length; i++) {
      const [row, col, value] = positions[i]
      setMatrix((prev) => {
        const newMatrix = prev.map((r) => [...r])
        newMatrix[row][col] = value
        return newMatrix
      })
      await new Promise((resolve) => setTimeout(resolve, speedMs))
    }

    setHtmlOutput(matrixToHTML(finalMatrix))
    setIsAnimating(false)
  }

  const cellPx = useMemo(() => {
    return match(size)
      .when(
        (s) => s <= 4,
        () => 48
      )
      .when(
        (s) => s <= 6,
        () => 40
      )
      .when(
        (s) => s <= 8,
        () => 32
      )
      .when(
        (s) => s <= 10,
        () => 28
      )
      .otherwise(() => 24)
  }, [size])

  const formattedHtml = useMemo(() => prettyPrintHtml(htmlOutput), [htmlOutput])

  useEffect(() => {
    generateMatrix()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size])

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="w-full mx-auto max-w-7xl px-4 sm:px-6 py-4 sm:py-8">
        <div className="mb-6 sm:mb-8 text-center sm:text-left">
          <h1 className="text-2xl sm:text-3xl font-bold text-indigo-800">Snail Matrix Generator</h1>
          <p className="text-sm sm:text-base text-indigo-900 mt-1">
            Generate a spiral matrix and the equivalent HTML
          </p>
        </div>
        <div className="bg-white border border-indigo-300 rounded-xl p-4 sm:p-5 mb-6 sm:mb-8 shadow-lg">
          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-4 sm:gap-6">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3">
              <div className="flex items-center gap-2 sm:gap-3">
                <Grid3X3 className="text-indigo-700" size={20} />
                <label className="font-medium text-black">Size</label>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={1}
                  max={12}
                  value={size}
                  onChange={(e) => setSize(parseInt(e.target.value))}
                  className="flex-1 sm:w-32 lg:w-44 accent-indigo-700"
                />
                <span className="inline-flex items-center justify-center px-2 py-1 text-sm font-medium rounded-md border text-indigo-800 border-indigo-300 bg-indigo-50 min-w-0">
                  {size} × {size}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3">
              <div className="flex items-center gap-2 sm:gap-3">
                <label className="font-medium text-black">Speed</label>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={5}
                  max={200}
                  value={speedMs}
                  onChange={(e) => setSpeedMs(parseInt(e.target.value))}
                  className="flex-1 sm:w-32 lg:w-44 accent-indigo-700"
                />
                <span className="text-sm text-black min-w-0">{speedMs} ms</span>
              </div>
            </div>

            <div className="flex justify-center sm:justify-start">
              <button
                onClick={() => void animateGeneration()}
                disabled={isAnimating}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 cursor-pointer text-white px-6 py-3 sm:px-4 sm:py-2 rounded-md shadow disabled:opacity-50 min-h-[44px]"
              >
                {isAnimating ? <RotateCcw className="animate-spin" size={16} /> : <Zap size={16} />}
                {isAnimating ? "Animating..." : "Animate"}
              </button>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
          <div className="bg-white border border-purple-300 rounded-xl p-4 sm:p-6 shadow-lg">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-2">
              <h2 className="text-lg sm:text-xl font-semibold text-black">
                Matrix {size}×{size}
              </h2>
              <span className="text-xs font-medium text-indigo-800 bg-indigo-50 border border-indigo-200 rounded px-2 py-1 self-start">
                Spiral fill
              </span>
            </div>

            <div className="flex justify-center overflow-x-auto">
              <div className="grid gap-1 p-3 sm:p-4 bg-white rounded-lg border border-indigo-300 min-w-fit">
                {matrix.map((row, i) => (
                  <div key={i} className="flex gap-1">
                    {row.map((cell, j) => (
                      <div
                        key={j}
                        style={{ width: cellPx, height: cellPx }}
                        className={`
                          flex items-center justify-center font-semibold text-xs sm:text-sm rounded-md
                          transition-transform duration-200 hover:scale-105 touch-manipulation
                          ${getCellColor(cell, size * size)}
                          ${cell === 0 ? "opacity-50" : ""}
                        `}
                      >
                        {cell || ""}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-4 sm:mt-6 grid grid-cols-2 gap-3 sm:gap-4 text-center">
              <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
                <div className="text-xl sm:text-2xl font-bold text-blue-800">{size * size}</div>
                <div className="text-xs sm:text-sm text-blue-900/80">Cells</div>
              </div>
              <div className="bg-emerald-50 rounded-lg p-3 border border-emerald-200">
                <div className="text-xl sm:text-2xl font-bold text-emerald-800">{size}</div>
                <div className="text-xs sm:text-sm text-emerald-900/80">Dimensions</div>
              </div>
            </div>
          </div>
          <div className="bg-white border border-green-300 rounded-xl p-4 sm:p-6 shadow-lg">
            <h2 className="text-lg sm:text-xl font-semibold text-black mb-4">HTML Output</h2>
            <div className="bg-black rounded-lg p-3 sm:p-4 overflow-auto max-h-64 sm:max-h-96 border border-black">
              <code className="text-green-300 text-xs font-mono whitespace-pre break-all">
                {formattedHtml || "Press Animate to see the HTML"}
              </code>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
