export const useUserColumns = () => {
  const userColumns = ref<Column[]>([
    { key: 'avatar', label: 'Avatar' },
    { key: 'username', label: 'Username' },
    { key: 'fullName', label: 'Full Name' },
    { key: 'email', label: 'Email' },
    { key: 'status', label: 'Status', trueText: 'Accepted', falseText: 'Blocked' },
    { key: 'createdAt', label: 'Signed At', date: true },
    { key: 'updatedAt', label: 'Updated At', date: true }
  ])

  return { userColumns }
}
