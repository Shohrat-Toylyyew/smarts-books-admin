export const getFirstLetters = (fullName: string | undefined): string => {
    let firstLetters = ''

    if (fullName) {
        for (const word of fullName.split(' ')) {
            if (firstLetters.length < 2) {
                firstLetters += word[0]?.toUpperCase()
            }
        }
    }

    return firstLetters
}
