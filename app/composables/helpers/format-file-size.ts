export const formatFileSize = (fileSizeByte: number, decimals = 2): string => {
  const k = 1024
  const sizes = ['KB', 'MB', 'GB', 'TB']

  // Enforce a minimum of 1 KB (1024 bytes)
  const effectiveBytes = Math.max(fileSizeByte, k)

  const i = Math.min(Math.floor(Math.log(effectiveBytes) / Math.log(k)) - 1, sizes.length - 1)

  const value = effectiveBytes / Math.pow(k, i + 1)
  return `${parseFloat(value.toFixed(decimals))} ${sizes[i]}`
}
