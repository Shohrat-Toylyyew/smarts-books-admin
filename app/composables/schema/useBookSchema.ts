import { toTypedSchema } from '@vee-validate/zod'
import * as z from 'zod'

export const useBookSchema = () => {
    const bookPayloadSchema = z.object({
        nameEn: z.string().min(1, 'English name is required'),
        nameRu: z.string().min(1, 'Russian name is required'),
        nameTr: z.string().min(1, 'Turkish name is required'),
        nameTk: z.string().min(1, 'Turkmen name is required'),
        coverImage: z.string().optional().nullable(),
        aboutBookEn: z.string().optional().nullable(),
        aboutBookRu: z.string().optional().nullable(),
        aboutBookTr: z.string().optional().nullable(),
        aboutBookTk: z.string().optional().nullable(),
        publishYear: z.coerce
            .number()
            .min(1000, 'Invalid year')
            .max(new Date().getFullYear() + 5, 'Invalid year'),
        serieId: z.string().min(1, 'Series is required'),
        authorId: z.string().min(1, 'Author is required'),
        genreIds: z.array(z.number()).min(1, 'At least one genre is required')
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
