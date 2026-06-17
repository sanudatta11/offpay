# OffPay

UPI payments without the internet.

OffPay uses India's `*99#` USSD-based UPI service to send money, check balance, and scan QR codes entirely over your SIM's voice channel — no mobile data, no Wi-Fi, no account.

## Monorepo Structure

```
offpay/
├── apps/
│   ├── android/          # Kotlin + Jetpack Compose Android app
│   └── web/              # Next.js dashboard
├── backend/
│   └── worker/           # Cloudflare Worker + D1
├── packages/
│   ├── shared-types/     # Shared type contracts
│   └── design-tokens/    # Colors, typography, spacing
└── docs/                 # Architecture, policies, launch assets
```

## Apps

- [Android](./apps/android/README.md)
- [Web](./apps/web/README.md)
- [Backend](./backend/worker/README.md)

## License

MIT
