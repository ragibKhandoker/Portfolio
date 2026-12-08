// The version of this deployment: the Git commit Vercel built it from. 'dev' outside Vercel, which turns the update
// check in layout.tsx off. It must be the same value in every file built from one deployment, so it is never derived
// from the clock.
export const BUILD = process.env.VERCEL_GIT_COMMIT_SHA || 'dev';
