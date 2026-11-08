export function usePerformWithLoading() {
    const { isLoading, LOADING_KEYS, startLoading, stopLoading } = useLoadingStore()

    async function performWithLoading<T>(key: LoadingKey, action: () => Promise<T>): Promise<T> {
        startLoading(key)

        try {
            return await action()
        } catch (error) {
            console.error(`Error in ${key}:`, error)
            throw error
        } finally {
            stopLoading(key)
        }
    }

    return {
        isLoading,
        LOADING_KEYS,

        performWithLoading
    }
}
