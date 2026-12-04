import { createContext, useContext } from 'react'

type Translation = readonly [string, string, string]

export const L = (ru: string, en: string, kk: string): Translation => [ru, en, kk]
export const ProgrammingLocale = createContext(1)

export function useLocale() {
  const locale = useContext(ProgrammingLocale)
  return { t: (value: Translation) => value[locale === 0 ? 1 : locale === 2 ? 2 : 0] }
}
