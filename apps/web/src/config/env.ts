type Env = {
  NEXT_PUBLIC_API_URL: string;
  NEXT_PUBLIC_APP_ENV: 'development' | 'production' | 'test';
};

declare global {
  namespace NodeJS {
    interface ProcessEnv extends Env {}
  }
}

export const env = {
  api: {
    url: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api',
  },
  app: {
    env: (process.env.NEXT_PUBLIC_APP_ENV || 'development') as 'development' | 'production' | 'test',
    isDev: process.env.NODE_ENV === 'development',
  },
} as const;
