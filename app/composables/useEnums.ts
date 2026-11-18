import { Role } from '~/types/enums/Role'
import { BookFormat } from '~/types/enums/Format'
import { FileStatus } from '~/types/enums/FileStatus'
import { Language } from '~/types/enums/Language'

export function useEnums() {
    const rolesRaw = Object.values(Role) as string[]
    const bookFormatsRaw = Object.values(BookFormat) as string[]
    const languagesRaw = Object.values(Language) as string[]
    const fileStatusesRaw = Object.values(FileStatus) as string[]

    const languageMap: Record<string, string> = {
        EN: 'English',
        RU: 'Russian',
        TK: 'Turkmen',
        TR: 'Turkish'
    }

    const formatLabel = (value: string): string => {
        if (!value) return ''
        const lower = value.toLowerCase()
        return lower.charAt(0).toUpperCase() + lower.slice(1)
    }

    // Specific formatting logic based on the enum types
    const formatEnumValue = (columnKey: string, value: unknown): unknown => {
        if (typeof value !== 'string') return value

        const upperVal = value.toUpperCase()

        // 1. Role: Capitalized
        if (columnKey === 'role' || rolesRaw.includes(value)) {
            const lower = value.toLowerCase()
            return lower.charAt(0).toUpperCase() + lower.slice(1)
        }

        // 2. Format: Unchanged uppercase
        if (columnKey === 'format' || bookFormatsRaw.includes(upperVal)) {
            return upperVal
        }

        // 3. Language: Full language name
        if (columnKey === 'language' || languageMap[upperVal] || languagesRaw.includes(upperVal)) {
            return languageMap[upperVal] || value
        }

        return formatLabel(value)
    }

    const isEnumColumn = (columnKey: string, value: unknown): boolean => {
        const enumKeys = ['role', 'format', 'language']
        if (enumKeys.includes(columnKey)) return true

        if (typeof value !== 'string') return false
        const upperVal = value.toUpperCase()

        return (
            rolesRaw.includes(value) ||
            bookFormatsRaw.includes(upperVal) ||
            languagesRaw.includes(upperVal)
        )
    }

    const createOptions = <T extends Record<string, string>>(enumObj: T) => {
        return Object.values(enumObj).map((val) => ({
            label: formatEnumValue('', val) as string,
            value: val
        }))
    }

    return {
        rolesRaw,
        bookFormatsRaw,
        fileStatusesRaw,
        languagesRaw,

        roleOptions: createOptions(Role),
        bookFormatOptions: createOptions(BookFormat),
        fileStatusOptions: createOptions(FileStatus),
        languageOptions: createOptions(Language),

        formatLabel,
        formatEnumValue,
        isEnumColumn
    }
}
