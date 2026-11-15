import withNuxt from './.nuxt/eslint.config.mjs'
import eslintPluginPrettierRecommended from 'eslint-plugin-prettier/recommended'

export default withNuxt([
    eslintPluginPrettierRecommended,
    {
        rules: {
            // Flag unused TypeScript/JavaScript variables, functions, parameters, and imports as errors
            '@typescript-eslint/no-unused-vars': [
                'error',
                {
                    vars: 'all',
                    args: 'after-used',
                    ignoreRestSiblings: true,
                    argsIgnorePattern: '^_',
                    varsIgnorePattern: '^_'
                }
            ],
            // Flag unused Vue components and template variables as errors
            'vue/no-unused-components': 'error',
            'vue/no-unused-vars': 'error',
            'vue/no-undef-components': 'warn' // Optional: alerts if you use a component that isn't imported/registered
        }
    }
])
