import { toTypedSchema } from '@vee-validate/zod'
import * as z from 'zod'

export const useBookFileSchema = () => {
  const singleFileSchema = {
    fileUrl: z.string().min(1, 'File URL is required'),
    fileSizeByte: z.coerce
      .number({ message: 'File size must be a number' })
      .nonnegative('File size must not be negative'),
    format: z.enum(['EPUB', 'PDF', 'MOBI', 'AZW3', 'FB2', 'DJVU'], {
      message: 'Format is required'
    }),
    language: z
      .enum(['EN', 'RU', 'TK'], {
        message: 'Language is required'
      })
      .optional()
      .nullable(),
    bookId: z.string().optional().nullable(),
    status: z
      .enum(['ACCEPTED', 'BLOCKED', 'PENDING'], {
        message: 'Status is required'
      })
      .optional(),
    downloadCount: z.coerce
      .number({ message: 'Download count must be a number' })
      .nonnegative('Download count must not be negative')
      .optional()
      .nullable(),
    uploaderId: z.string().optional().nullable()
  }

  const bookFileSchema = toTypedSchema(
    z.object({
      books: z.array(z.object(singleFileSchema)).min(1, 'At least one file is required')
    })
  )

  return { singleFileSchema, bookFileSchema }
}
