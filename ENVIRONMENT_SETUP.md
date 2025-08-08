# Environment Variables Setup

Untuk menjalankan aplikasi dengan benar, Anda perlu mengatur environment variables berikut:

## 1. Buat file `.env.local` di root project

```bash
# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3005
NEXTAUTH_SECRET=your-secret-key-here

# Google OAuth (Opsional)
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

# Facebook OAuth (Opsional)
FACEBOOK_CLIENT_ID=your-facebook-client-id
FACEBOOK_CLIENT_SECRET=your-facebook-client-secret

# GitHub OAuth (Opsional)
GITHUB_ID=your-github-client-id
GITHUB_SECRET=your-github-client-secret
```

## 2. Generate NEXTAUTH_SECRET

Untuk production, generate secret key yang aman:

```bash
openssl rand -base64 32
```

## 3. Setup OAuth Providers (Opsional)

### Google OAuth
1. Buka [Google Cloud Console](https://console.cloud.google.com/)
2. Buat project baru atau pilih yang ada
3. Aktifkan Google+ API
4. Buat OAuth 2.0 credentials
5. Tambahkan authorized redirect URIs:
   - `http://localhost:3005/api/auth/callback/google` (development)
   - `https://yourdomain.com/api/auth/callback/google` (production)

### Facebook OAuth
1. Buka [Facebook Developers](https://developers.facebook.com/)
2. Buat app baru
3. Tambahkan Facebook Login product
4. Konfigurasi OAuth redirect URIs

### GitHub OAuth
1. Buka [GitHub Developer Settings](https://github.com/settings/developers)
2. Buat OAuth App baru
3. Tambahkan callback URL

## 4. Restart Development Server

Setelah mengatur environment variables:

```bash
npm run dev
```

## Troubleshooting

### Logout tidak berfungsi
- Pastikan `NEXTAUTH_URL` sudah benar
- Pastikan `NEXTAUTH_SECRET` sudah diatur
- Cek console browser untuk error

### OAuth tidak berfungsi
- Pastikan client ID dan secret sudah benar
- Pastikan redirect URIs sudah dikonfigurasi dengan benar
- Cek network tab di browser developer tools
