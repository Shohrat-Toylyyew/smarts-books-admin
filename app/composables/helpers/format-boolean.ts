export const formatBoolean = (value: boolean, trueText = 'True', falseText = 'False'): string => {
    return value ? trueText : falseText
}
