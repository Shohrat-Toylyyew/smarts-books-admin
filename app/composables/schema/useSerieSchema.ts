// app/composables/schema/useSerieSchema.ts
import { toTypedSchema } from '@vee-validate/zod'
import * as z from 'zod'

export const useSerieSchema = () => {
    const singleSerieSchema = {
        nameEn: z.string().min(1, 'English name is required'),
        nameRu: z.string().min(1, 'Russian name is required'),
        nameTr: z.string().min(1, 'Turkish name is required'),
        nameTk: z.string().min(1, 'Turkmen name is required'),
        aboutSerieEn: z.string().optional().nullable(),
        aboutSerieRu: z.string().optional().nullable(),
        aboutSerieTr: z.string().optional().nullable(),
        aboutSerieTk: z.string().optional().nullable(),
        startYear: z.coerce.number({ message: 'Start year must be a number' }),
        endYear: z.coerce.number({ message: 'End year must be a number' }),
        authorId: z.string().min(1, 'Author is required')
    }

    const serieSchema = toTypedSchema(
        z.object({
            series: z.array(z.object(singleSerieSchema)).min(1, 'At least one series is required')
        })
    )

    return { singleSerieSchema, serieSchema }
}
