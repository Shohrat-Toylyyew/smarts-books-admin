// app/composables/useLocalizedName.ts
export const useLocalizedName = () => {
  const { locale } = useI18n()
  const { getLocalized } = useLocalizedField()

  // Resolve a localized name from a list of items by id.
  // labelField defaults to 'name' which maps to nameTk / nameEn / nameRu by locale.
  const getName = <T extends Record<string, unknown>>(
    items: T[] | null | undefined,
    id: string | number | null | undefined,
    {
      valueField = 'id',
      labelField = 'name',
      fallback = '-'
    }: {
      valueField?: string
      labelField?: string
      fallback?: string
    } = {}
  ): string => {
    if (!items || id == null) return fallback

    const item = items.find((i) => i[valueField] == id)
    if (!item) return fallback

    return getLocalized(item, labelField, fallback)
  }

  // Expose locale so callers can reactively depend on the current language
  return {
    getName,
    locale
  }
}
