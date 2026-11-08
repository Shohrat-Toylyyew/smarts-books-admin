import { Role } from '~/types/enums/Role'
import { BookFormat } from '~/types/enums/Format'
import { FileStatus } from '~/types/enums/FileStatus'
import { Language } from '~/types/enums/Language'

export function useEnums() {
    const formatLabel = (value: string): string => {
        if (!value) return ''

        const lower = value.toLowerCase()
        return lower.charAt(0).toUpperCase() + lower.slice(1)
    }

    const createOptions = <T extends Record<string, string>>(enumObj: T) => {
        return Object.values(enumObj).map((val) => ({
            label: formatLabel(val),
            value: val
        }))
    }

    return {
        rolesRaw: Object.values(Role),
        bookFormatsRaw: Object.values(BookFormat),
        fileStatusesRaw: Object.values(FileStatus),
        languagesRaw: Object.values(Language),

        roleOptions: createOptions(Role),
        bookFormatOptions: createOptions(BookFormat),
        fileStatusOptions: createOptions(FileStatus),
        languageOptions: createOptions(Language),

        formatLabel
    }
}
