export const useAdminColumns = () => {
    const adminColumns = ref<Column[]>([
        { key: 'avatar', label: 'Avatar' },
        { key: 'username', label: 'Username' },
        { key: 'fullName', label: 'Full Name' },
        { key: 'role', label: 'Role' },
        { key: 'status', label: 'Status', trueText: 'Accepted', falseText: 'Blocked' }
    ])

    return { adminColumns }
}
