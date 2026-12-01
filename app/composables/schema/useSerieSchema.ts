// app/composables/schema/useSerieSchema.ts
import { toTypedSchema } from '@vee-validate/zod'
import * as z from 'zod'

export const useSerieSchema = () => {
    const singleSerieSchema = {
        nameEn: z.string().min(1, 'English name is required'),
        nameRu: z.string().min(1, 'Russian name is required'),
        nameTk: z.string().min(1, 'Turkmen name is required'),
        aboutSerieEn: z.string().optional().nullable(),
        aboutSerieRu: z.string().optional().nullable(),
        aboutSerieTk: z.string().optional().nullable(),
        startYear: z.coerce
            .number({ message: 'Start year must be a number' })
            .max(new Date().getFullYear(), 'Year must not be in the future')
            .optional()
            .nullable(),
        endYear: z.coerce
            .number({ message: 'End year must be a number' })
            .max(new Date().getFullYear(), 'Year must not be in the future')
            .optional()
            .nullable(),
        authorId: z.string().optional().nullable()
    }

    const serieSchema = toTypedSchema(
        z.object({
            series: z
                .array(
                    z.object(singleSerieSchema).superRefine((data, ctx) => {
                        if (
                            data.startYear !== null &&
                            data.startYear !== undefined &&
                            data.endYear !== null &&
                            data.endYear !== undefined &&
                            data.endYear < data.startYear
                        ) {
                            ctx.addIssue({
                                code: z.ZodIssueCode.custom,
                                message: 'End year must be equal or greater than start year',
                                path: ['endYear']
                            })
                        }
                    })
                )
                .min(1, 'At least one series is required')
        })
    )

    return { singleSerieSchema, serieSchema }
}
