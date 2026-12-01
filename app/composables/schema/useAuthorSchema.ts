import z from 'zod'

export const useAuthorSchema = () => {
    const singleAuthorSchema = {
        nameEn: z.string().min(1, 'English name is required'),
        nameRu: z.string().min(1, 'Russian name is required'),
        nameTk: z.string().min(1, 'Turkmen name is required'),
        authorImage: z.string().optional().nullable(),
        aboutAuthorEn: z.string().optional().nullable(),
        aboutAuthorRu: z.string().optional().nullable(),
        aboutAuthorTk: z.string().optional().nullable(),
        birthYear: z
            .number({ message: 'Birth year must be a number' })
            .max(new Date().getFullYear(), 'Year must not be in the future'),
        deathYear: z
            .number({ message: 'Death year must be a number' })
            .max(new Date().getFullYear(), 'Year must not be in the future')
            .optional()
            .nullable()
    }

    const authorSchema = toTypedSchema(
        z.object({
            authors: z
                .array(
                    z.object(singleAuthorSchema).superRefine((data, ctx) => {
                        if (
                            data.deathYear !== null &&
                            data.deathYear !== undefined &&
                            data.birthYear !== null &&
                            data.birthYear !== undefined &&
                            data.deathYear <= data.birthYear
                        ) {
                            ctx.addIssue({
                                code: z.ZodIssueCode.custom,
                                message: 'Death year must be greater than birth year',
                                path: ['deathYear']
                            })
                        }
                    })
                )
                .min(1, 'At least one author is required')
        })
    )

    return { singleAuthorSchema, authorSchema }
}
