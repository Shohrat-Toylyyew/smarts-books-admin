import z from 'zod'

export const useAuthorSchema = () => {
    const singleAuthorSchema = {
        nameEn: z.string().min(1, 'English name is required'),
        nameRu: z.string().min(1, 'Russian name is required'),
        nameTr: z.string().min(1, 'Turkish name is required'),
        nameTk: z.string().min(1, 'Turkmen name is required'),
        authorImage: z.string().optional().nullable(),
        aboutAuthorEn: z.string().optional().nullable(),
        aboutAuthorRu: z.string().optional().nullable(),
        aboutAuthorTr: z.string().optional().nullable(),
        aboutAuthorTk: z.string().optional().nullable(),
        birthYear: z.number({ message: 'Birth year must be a number' }),
        deathYear: z.number({ message: 'Death year must be a number' }).optional().nullable()
    }

    const authorSchema = toTypedSchema(
        z.object({
            authors: z.array(z.object(singleAuthorSchema)).min(1, 'At least one author is required')
        })
    )

    return { singleAuthorSchema, authorSchema }
}
