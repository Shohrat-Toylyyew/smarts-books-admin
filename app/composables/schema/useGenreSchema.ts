import z from 'zod'

export const useGenreSchema = () => {
    const singleGenreSchema = {
        nameEn: z.string().min(1, 'Name En is required'),
        nameRu: z.string().min(1, 'Name Ru is required'),
        nameTr: z.string().min(1, 'Name Tr is required'),
        nameTk: z.string().min(1, 'Name Tk is required')
    }

    const genreSchema = toTypedSchema(
        z.object({
            genres: z.array(z.object(singleGenreSchema)).min(1, 'At least one genre is required')
        })
    )

    return { singleGenreSchema, genreSchema }
}
