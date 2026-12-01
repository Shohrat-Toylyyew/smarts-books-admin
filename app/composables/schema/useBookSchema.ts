import { toTypedSchema } from '@vee-validate/zod'
import * as z from 'zod'

export const useBookSchema = () => {
  const bookPayloadSchema = z.object({
    nameEn: z.string().min(1, 'English name is required'),
    nameRu: z.string().min(1, 'Russian name is required'),
    nameTk: z.string().min(1, 'Turkmen name is required'),
    coverImage: z.string().optional().nullable(),
    aboutBookEn: z.string().optional().nullable(),
    aboutBookRu: z.string().optional().nullable(),
    aboutBookTk: z.string().optional().nullable(),
    publishYear: z.coerce
      .number()
      .max(new Date().getFullYear(), 'Invalid year')
      .optional()
      .nullable(),
    serieId: z.string().optional().nullable(),
    authorId: z.string().optional().nullable(),
    genres: z.array(z.number()).optional().nullable()
  })

  const bookSchema = toTypedSchema(
    z.object({
      books: z.array(bookPayloadSchema)
    })
  )

  return {
    bookSchema
  }
}
