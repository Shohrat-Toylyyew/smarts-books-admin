// app/composables/useLocalizedField.ts
export const useLocalizedField = () => {
    const { locale } = useI18n()

    const getLocalized = <T extends object>(
        obj: T | null | undefined,
        field: string,
        fallback: string = '-'
    ): string => {
        if (!obj) return fallback

        // Cast object to a record map for dynamic key lookup
        const record = obj as Record<string, unknown>

        // Capitalize locale (e.g. 'tk' -> 'Tk', 'ru' -> 'Ru')
        const currentLang = locale.value.charAt(0).toUpperCase() + locale.value.slice(1)
        const localizedKey = `${field}${currentLang}`
        const englishKey = `${field}En`

        // 1. Check current locale (e.g. author.nameTk)
        const localizedVal = record[localizedKey]
        if (localizedVal !== undefined && localizedVal !== null && localizedVal !== '') {
            return String(localizedVal)
        }

        // 2. Fallback to English (e.g. author.nameEn)
        const englishVal = record[englishKey]
        if (englishVal !== undefined && englishVal !== null && englishVal !== '') {
            return String(englishVal)
        }

        // 3. Check exact base field if it exists (e.g. author.name)
        const baseVal = record[field]
        if (baseVal !== undefined && baseVal !== null && baseVal !== '') {
            return String(baseVal)
        }

        return fallback
    }

    return {
        getLocalized
    }
}
