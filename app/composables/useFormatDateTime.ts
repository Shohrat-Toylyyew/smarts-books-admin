export const useFormatDateTime = () => {
  // const { t } = useI18n()

  const pad = (value: number) => {
    return String(value).padStart(2, '0')
  }

  const formatDateTime = (dateString: string): string => {
    const normalizedDateString = dateString.endsWith('Z') ? dateString.slice(0, -1) : dateString

    const date = new Date(normalizedDateString)
    // const now = new Date()

    // const diffInMs = now.getTime() - date.getTime()
    // const diffInMinutes = Math.floor(diffInMs / (1000 * 60))
    // const diffInHours = diffInMs / (1000 * 60 * 60)

    // if (diffInHours < 24 && diffInHours >= 0) {
    //   if (diffInMinutes < 1) return t('notification.just_now')

    //   if (diffInMinutes < 60) {
    //     return t('notification.before_minutes', { n: diffInMinutes })
    //   }

    //   const hours = Math.floor(diffInHours)
    //   return t('notification.before_hours', { n: hours })
    // }

    const day = pad(date.getDate())
    const month = pad(date.getMonth() + 1)
    const year = date.getFullYear()
    const hours = pad(date.getHours())
    const minutes = pad(date.getMinutes())

    return `${day}.${month}.${year} ${hours}:${minutes}`
  }

  return { formatDateTime }
}
