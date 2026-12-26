# Rewind Wala
Play karo, 2000s mein kho jao.

Run npm ci and npm run dev with Node 22+. Use npm run build for production.
Three original instrumental demo loops play by default. To switch to YouTube, copy .env.example to .env.local and set VITE_YOUTUBE_PLAYLIST_ID to the list parameter of a public or unlisted playlist. Restart Vite or rebuild. Verify each track permits embedding on the deployed domain.

## Deploy

Import this repository into Vercel with the Vite preset. Set VITE_YOUTUBE_PLAYLIST_ID when the playlist is ready. For the live listener count, connect an Upstash Redis database and set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN in Vercel. The count shows unique active tabs from the past 45 seconds and disappears when the service is unavailable. Keep the Redis token server-side.
