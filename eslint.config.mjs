import nextConfig from 'eslint-config-next';
import prettierConfig from 'eslint-config-prettier';

const eslintConfig = [
  {
    ignores: ['node_modules/**', '.next/**', 'out/**', 'build/**', 'release/**', 'next-env.d.ts'],
  },
  ...nextConfig,
  prettierConfig,
];

export default eslintConfig;
