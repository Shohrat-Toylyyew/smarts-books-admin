import { computed, unref, type Ref } from 'vue'
import { toTypedSchema } from '@vee-validate/zod'
import * as z from 'zod'

export const useAdminSchema = (isEditing: boolean | Ref<boolean>) => {
    const { rolesRaw } = useEnums()

    const adminSchema = computed(() => {
        const editing = unref(isEditing)

        return toTypedSchema(
            z.object({
                username: z.string().min(1, 'Username is required'),
                fullName: z.string().min(1, 'Full name is required'),
                password: editing
                    ? z.string().optional()
                    : z.string().min(8, 'Password must be at least 8 characters'),
                role: z.enum(rolesRaw as [string, ...string[]], {
                    message: 'Please select a valid role'
                }),
                avatar: z.string().optional().nullable(),
                status: z.boolean().optional()
            })
        )
    })

    return { adminSchema }
}
