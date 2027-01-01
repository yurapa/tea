# Namecheap deployment

**Last Updated**: 2027-01-01
**Applies To**: `teavibe.online` on Namecheap shared hosting (cPanel, CloudLinux 8, Phusion Passenger)

GitHub Actions builds a Next.js standalone release and activates it over SSH. Public DNS may still point elsewhere while this host is being proven, so health checks address the server by IP.

## What runs where

| Item | Location |
|---|---|
| Application root | `/home/yurapa/apps/tea/current` (symlink to a release) |
| Releases | `/home/yurapa/apps/tea/releases/<sha>` |
| Runtime secrets | `/home/yurapa/apps/tea/shared/.env` (mode 600, never in git) |
| Passenger startup file | `server.js` in the application root |
| Passenger restart | touch `/home/yurapa/apps/tea/current/tmp/restart.txt` |
| Node | 26.15.1 on the host, and `.nvmrc` in CI |

`next.config.ts` sets `output: 'standalone'`. The workflow copies `.next/standalone`, then `.next/static` to `.next/static` and `public` to `public` inside the release. The generated standalone `server.js` is renamed to `next-server.js`. `deploy/passenger-server.cjs` is installed as `server.js` because Passenger loads the startup file with `require()`.

The wrapper changes into the application root, loads `.env` without printing it, and sets `HOSTNAME=localhost` so standalone locale rewrites stay internal. Passenger overrides `listen()`, so the bind address does not need to be public.

## Database

The shared host blocks outbound TCP 5432. Prisma always uses the Neon serverless driver (`@prisma/adapter-neon` and `@neondatabase/serverless`) with `ws` as `webSocketConstructor`. There is no TCP fallback.

`prisma/schema/schema.prisma` sets `binaryTargets` to `native`, `rhel-openssl-3.0.x`, and `rhel-openssl-1.1.x`. The CloudLinux host needs the OpenSSL 1.1 engine files, and the release assembly fails if those files are missing from the standalone output.

This deploy does not run migrations or seeds.

## Build-time variables

These are inlined by `next build` and come from GitHub Actions repository variables:

- `NEXT_PUBLIC_GTM_ID`
- `NEXT_PUBLIC_SERVER_URL` (`https://teavibe.online`)
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
- `NEXT_PUBLIC_APP_NAME`
- `NEXT_PUBLIC_APP_DESCRIPTION`

## Runtime variables

Read by the server from `shared/.env`:

- `DATABASE_URL` (Neon pooler URL; queried over HTTPS/WebSockets, not TCP 5432)
- `NEXTAUTH_URL` and `NEXTAUTH_URL_INTERNAL` (`https://teavibe.online`)
- `NEXTAUTH_SECRET` (Auth.js also accepts `AUTH_SECRET`)
- `AUTH_TRUST_HOST=true`
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `PAYPAL_CLIENT_ID`
- `PAYPAL_APP_SECRET`
- `PAYPAL_API_URL` (optional; defaults to the PayPal sandbox API)
- `RESEND_API_KEY`
- `ENCRYPTION_KEY`
- `SENDER_EMAIL`
- `NODE_ENV`
- `UPLOADTHING_TOKEN` (admin image uploads)
- `UPLOADTHING_SECRET` and `UPLOADTHING_APPID` if the installed UploadThing version still reads those names

Optional runtime values with code defaults: `PAYMENT_METHODS`, `DEFAULT_PAYMENT_METHOD`, `PAGE_SIZE`, `USER_ROLES`, `LATEST_PRODUCTS_LIMIT`, `NEXT_PUBLIC_GOOGLE_ANALYTICS_ID`.

If `shared/.env` is missing, the deploy fails. The previous release stays in place only when activation has not happened yet; a failed health check rolls `current` back.

## Workflow

`.github/workflows/deploy-namecheap.yml` deploys from `main`. It also accepts `workflow_dispatch`. A temporary `dev` push trigger is present until release and is marked `# TEMP: remove before release`. The `namecheap` environment allows `main` and, temporarily, `dev`. The workflow uses a concurrency group so only one deploy runs at a time.

1. `npm ci`, lint, type-check, and `next build`.
2. Assemble and tar the release, including the `rhel-openssl-1.1.x` engine files.
3. Upload the archive to `~/apps/tea/releases/<sha>` and extract it.
4. Symlink `shared/.env` into the release.
5. On the first run, move a real `current` directory to `current.cpanel-orig`.
6. Point `current` at the new release with a temporary symlink and `mv -T`.
7. Touch `tmp/restart.txt`.
8. Require HTTPS 200 from `curl -k --resolve teavibe.online:443:198.177.120.99` for `/`, `/uk`, one product page, `/cart`, and `/sign-in`. The home page must link to a product and must not render the catalog-unavailable marker.
9. If the health check fails, point `current` back at the previous release, or at `current.cpanel-orig` on the first run, restart Passenger, and fail the job.
10. Keep the three newest release directories.

## Manual rollback

```bash
# on the server, as yurapa
ls -1dt ~/apps/tea/releases/*/
ln -sfn ~/apps/tea/releases/<previous-sha> ~/apps/tea/current.tmp
mv -T ~/apps/tea/current.tmp ~/apps/tea/current
mkdir -p ~/apps/tea/current/tmp
touch ~/apps/tea/current/tmp/restart.txt
```

To restore the directory cPanel created before the first symlink deploy:

```bash
rm ~/apps/tea/current
mv ~/apps/tea/current.cpanel-orig ~/apps/tea/current
touch ~/apps/tea/current/tmp/restart.txt
```

Only do that if `current` is still a symlink. Do not delete `current.cpanel-orig` until a release deploy has been healthy.
