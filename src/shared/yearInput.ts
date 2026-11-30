/** D-05 e D-07: inteiro positivo de 4 dígitos (sem zero à esquerda). */
const FOUR_DIGIT_YEAR = /^[1-9]\d{3}$/

export function parseYearInput(value: string): number | null {
  const trimmed = value.trim()
  return FOUR_DIGIT_YEAR.test(trimmed) ? Number(trimmed) : null
}
