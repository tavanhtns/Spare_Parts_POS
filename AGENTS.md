# AGENTS.md

> ເອກະສານແນະນຳສຳລັບ AI Coding Agents (Claude, Copilot, Cursor, etc.) ໃນການພັດທະນາ **ລະບົບຂາຍອາໄຫຼ່ (Spare Parts POS)**.
> ກະລຸນາອ່ານໄຟລ໌ນີ້ກ່ອນສ້າງ / ດັດແກ້ code ທຸກຄັ້ງ.

---

## 1. ພາບລວມໂຄງການ (Project Overview)

ລະບົບ **Spare Parts POS** ເປັນເວັບແອັບແບບ Cloud-Native ສຳລັບຮ້ານຂາຍອາໄຫຼ່ລົດ (ລົດໃຫຍ່, ລົດຈັກ, ເຄື່ອງຈັກກະສິກຳ ແລະ ອື່ນໆ). ໃຊ້ງານໄດ້ທັງ:

- 💻 **PC / Notebook** (≥ 1280px)
- 📱 **Tablet / iPad** (768px – 1279px)
- 📲 **Mobile Phone** (< 768px)

ເປົ້າໝາຍຫຼັກ: ໃຊ້ງານງ່າຍ, ໄວ, ມີ offline-friendly cache, ແລະ ສາມາດ scale ໄດ້ບົນ AWS Serverless.

---

## 2. Tech Stack

### 2.1 Frontend
| ສ່ວນປະກອບ | ເຄື່ອງມື |
|---|---|
| Framework | **React 18+** |
| Build Tool | **Vite** |
| ພາສາ | **TypeScript (strict mode)** |
| Styling | **Tailwind CSS v3+** |
| State Mgmt | **Zustand** + **TanStack Query (React Query)** |
| Routing | **React Router v6** |
| Forms | **React Hook Form** + **Zod** |
| Icons | **lucide-react** |
| HTTP Client | **Axios** (ມີ interceptor ສຳລັບ JWT) |
| Charts | **Recharts** |
| Date | **date-fns** |
| Notifications | **sonner** ຫຼື **react-hot-toast** |

### 2.2 Backend
| ສ່ວນປະກອບ | ເຄື່ອງມື |
|---|---|
| Runtime | **Node.js 20.x** (AWS Lambda) |
| ພາສາ | **TypeScript (strict mode)** |
| Framework | **AWS Lambda + API Gateway (REST)** |
| Validation | **Zod** |
| IaC | **AWS SAM** ຫຼື **Serverless Framework** ຫຼື **AWS CDK** |
| Logging | **pino** (JSON structured logs) |
| Auth | **Amazon Cognito** + **JWT** |

### 2.3 Database & Storage
- **Amazon DynamoDB** — `@aws-sdk/client-dynamodb`, `@aws-sdk/lib-dynamodb` — *single-table design*
- **Amazon S3** — `@aws-sdk/client-s3` — ສຳລັບຮູບສິນຄ້າ, ໃບເກັບເງິນ PDF, ໄຟລ໌ import/export
- **Amazon CloudFront** — CDN ສຳລັບ S3 assets

---

## 3. ສີ Theme (Design Tokens)

ໃຊ້ palette ສີຟ້າ minimal ດັ່ງລຸ່ມນີ້. ກຳນົດໄວ້ໃນ `tailwind.config.ts`:

```ts
// tailwind.config.ts
export default {
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#F0F3FA', // background ອ່ອນສຸດ, cards
          100: '#D5DEEF', // hover surface, dividers
          200: '#B1C9EF', // borders, disabled
          300: '#8AAEE0', // secondary buttons, badges
          500: '#628ECB', // primary accent, links
          700: '#395886', // primary button, headings, text เน้น
        },
      },
      fontFamily: {
        sans: ['Inter', 'Noto Sans Lao', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        'xl': '0.875rem',
        '2xl': '1.25rem',
      },
    },
  },
};
```

### ກົດການໃຊ້ສີ
- **Primary action / CTA** → `bg-brand-700` ກັບ `hover:bg-brand-500`
- **Background app** → `bg-brand-50`
- **Card / Surface** → `bg-white` ມີ `border border-brand-100`
- **Text หลัก** → `text-brand-700` ຫຼື `text-slate-800`
- **Text รอง** → `text-brand-500`
- **Disabled** → `bg-brand-200 text-white`
- **Success / Warning / Danger** → ໃຊ້ Tailwind defaults (`emerald-*`, `amber-*`, `red-*`) ແຕ່ໃຫ້ desaturated ໜ້ອຍໜຶ່ງ

> ⚠️ ຫ້າມໃຊ້ສີຫ່າງຈາກ palette ນີ້ ຍົກເວັ້ນສີ semantic (success/warning/danger).

---

## 4. ໂມດູນ (Features) ຂອງລະບົບ POS

### 4.1 Dashboard
- ສະຫຼຸບຍອດຂາຍວັນ / ອາທິດ / ເດືອນ
- ສິນຄ້າຂາຍດີ Top 10
- Stock alerts (ສິນຄ້າໃກ້ໝົດ)
- Chart ລາຍຮັບ (Recharts)

### 4.2 ການຂາຍ (Sales / POS Screen)
- ໜ້າຈໍຂາຍແບບ touch-friendly (ສຳຄັນສຳລັບ tablet)
- ຄົ້ນຫາສິນຄ້າ: ບາໂຄດ, ລະຫັດອາໄຫຼ່, ຊື່
- ກະຕ່າສິນຄ້າ (cart) ດ້ານຂວາ
- ສ່ວນຫຼຸດ: ເປີເຊັນ / ຈຳນວນເງິນ
- ການຊຳລະ: ເງິນສົດ, ໂອນທະນາຄານ, QR Pay, ບັດ
- ພິມໃບເກັບເງິນ (thermal 80mm + A4 PDF ໃນ S3)
- Hold / Recall bill

### 4.3 ສິນຄ້າ & ສາງ (Inventory)
- CRUD ສິນຄ້າ (SKU, ຊື່, ຍີ່ຫໍ້, ລຸ່ນລົດທີ່ຮອງຮັບ, ບາໂຄດ, ຮູບ)
- ຮູບສິນຄ້າ → upload ໄປ S3 ຜ່ານ presigned URL
- ໝວດໝູ່ / ຍີ່ຫໍ້ / ໜ່ວຍນັບ
- ການເຄື່ອນໄຫວສາງ (stock movement: IN, OUT, ADJUST, TRANSFER)
- Multi-warehouse (ຖ້າມີຫຼາຍສາຂາ)
- Stocktake (ກວດນັບ)

### 4.4 ການຊື້ / Purchase
- ໃບສັ່ງຊື້ (PO) → ຮັບສິນຄ້າ → ອັບເດດ stock
- ຜູ້ສະໜອງ (Suppliers)

### 4.5 ລູກຄ້າ (Customers)
- CRM ພື້ນຖານ: ຊື່, ເບີໂທ, ທີ່ຢູ່, ປະຫວັດການຊື້
- ລະບົບສະສົມຄະແນນ (optional)

### 4.6 ລາຍງານ (Reports)
- ລາຍງານຂາຍປະຈຳວັນ / ເດືອນ / ປີ
- ກຳໄລ / ຂາດທຶນ
- Top products, Top customers
- Export Excel / PDF

### 4.7 ຜູ້ໃຊ້ & ສິດທິ (Users & RBAC)
- Roles: `OWNER`, `MANAGER`, `CASHIER`, `STOCK`
- Audit log

### 4.8 ການຕັ້ງຄ່າ (Settings)
- ຂໍ້ມູນຮ້ານ, ໂລໂກ, ສະກຸນເງິນ (LAK / THB / USD)
- ອັດຕາພາສີ VAT
- Template ໃບເກັບເງິນ

---

## 5. ໂຄງສ້າງໂຟນເດີ (Folder Structure)

```
repo-root/
├── frontend/
│   ├── src/
│   │   ├── app/                 # Router, providers
│   │   ├── pages/               # Route-level pages
│   │   │   ├── pos/
│   │   │   ├── inventory/
│   │   │   ├── reports/
│   │   │   └── settings/
│   │   ├── features/            # Domain logic (hooks, slices)
│   │   ├── components/
│   │   │   ├── ui/              # Buttons, Input, Modal, Card
│   │   │   └── layout/          # Sidebar, Topbar, Shell
│   │   ├── lib/                 # axios, utils, formatters
│   │   ├── hooks/
│   │   ├── stores/              # Zustand stores
│   │   ├── types/
│   │   └── styles/
│   ├── public/
│   ├── tailwind.config.ts
│   ├── vite.config.ts
│   └── tsconfig.json
│
├── backend/
│   ├── src/
│   │   ├── handlers/            # 1 ໄຟລ໌ = 1 Lambda
│   │   │   ├── sales/
│   │   │   ├── products/
│   │   │   ├── customers/
│   │   │   └── reports/
│   │   ├── lib/
│   │   │   ├── dynamo.ts        # DocumentClient singleton
│   │   │   ├── s3.ts
│   │   │   ├── response.ts      # API Gateway response helpers
│   │   │   └── auth.ts          # JWT verify (Cognito)
│   │   ├── repositories/        # Data access (single-table queries)
│   │   ├── services/            # Business logic
│   │   ├── schemas/             # Zod schemas
│   │   └── types/
│   ├── template.yaml            # SAM (ຫຼື serverless.yml / CDK)
│   └── tsconfig.json
│
├── shared/                      # types ທີ່ frontend + backend ໃຊ້ຮ່ວມ
│   └── types/
│
├── AGENTS.md                    # ໄຟລ໌ນີ້
└── README.md
```

---

## 6. ການອອກແບບຖານຂໍ້ມູນ (DynamoDB Single-Table Design)

### 6.1 ຕາຕະລາງດຽວ: `PosTable`

| Attribute | Type | ໝາຍເຫດ |
|---|---|---|
| `PK` | String | Partition Key |
| `SK` | String | Sort Key |
| `GSI1PK` | String | Global Secondary Index 1 PK |
| `GSI1SK` | String | Global Secondary Index 1 SK |
| `GSI2PK` | String | (ສຳລັບ status / barcode lookup) |
| `GSI2SK` | String | |
| `Type` | String | ປະເພດ entity (PRODUCT, SALE, USER ...) |
| `Data` | Map | payload จริงຂອງ entity |
| `CreatedAt` | String (ISO) | |
| `UpdatedAt` | String (ISO) | |

### 6.2 ຮູບແບບ Key (Access Patterns)

| Entity | PK | SK | GSI1PK | GSI1SK |
|---|---|---|---|---|
| Tenant / Store | `TENANT#<tenantId>` | `META` | — | — |
| User | `TENANT#<tenantId>` | `USER#<userId>` | `USER#<email>` | `TENANT#<tenantId>` |
| Product | `TENANT#<tenantId>` | `PRODUCT#<sku>` | `CATEGORY#<categoryId>` | `PRODUCT#<sku>` |
| Product (by barcode) | (ດຽວກັນ) | (ດຽວກັນ) | `BARCODE#<code>` | `PRODUCT#<sku>` (GSI2) |
| Category | `TENANT#<tenantId>` | `CATEGORY#<categoryId>` | — | — |
| Stock Movement | `TENANT#<tenantId>` | `STOCK#<sku>#<isoTs>` | `MOVEMENT#<type>` | `<isoTs>` |
| Customer | `TENANT#<tenantId>` | `CUSTOMER#<customerId>` | `CUSTOMER#PHONE#<phone>` | `<customerId>` |
| Sale (Order) | `TENANT#<tenantId>` | `SALE#<isoTs>#<saleId>` | `SALE#DATE#<yyyy-mm-dd>` | `<isoTs>` |
| Sale Item | `SALE#<saleId>` | `ITEM#<sku>` | — | — |
| Supplier | `TENANT#<tenantId>` | `SUPPLIER#<supplierId>` | — | — |
| Purchase Order | `TENANT#<tenantId>` | `PO#<isoTs>#<poId>` | `PO#STATUS#<status>` | `<isoTs>` |

### 6.3 Access Patterns ທີ່ຮອງຮັບ
1. ດຶງສິນຄ້າທັງໝົດຂອງ tenant → `Query PK = TENANT#x AND begins_with(SK, "PRODUCT#")`
2. ຄົ້ນຫາສິນຄ້າຕາມ barcode → `Query GSI2 PK = BARCODE#xxxx`
3. ດຶງສິນຄ້າຕາມໝວດ → `Query GSI1 PK = CATEGORY#xxx`
4. ການຂາຍຂອງມື້ໃດໜຶ່ງ → `Query GSI1 PK = SALE#DATE#2026-06-18`
5. ປະຫວັດການເຄື່ອນໄຫວສິນຄ້າ 1 SKU → `Query PK = TENANT#x AND begins_with(SK, "STOCK#<sku>#")`
6. ລາຍການໃນບິນ 1 ບິນ → `Query PK = SALE#<saleId>`

### 6.4 ກົດການຂຽນ (Write Rules)
- **ທຸກລາຍການ** ມີ `tenantId` → multi-tenant safe
- ໃຊ້ **TransactWriteItems** ສຳລັບ: ສ້າງບິນ + ຫັກສະຕ໋ອກ + ບັນທຶກ stock movement
- ຫ້າມໃຊ້ `Scan` ໃນ production code (ຍົກເວັ້ນ admin tools)
- ໃຊ້ `ConditionExpression` ປ້ອງກັນ overwrite

---

## 7. API Conventions

### 7.1 Base path
```
https://api.<domain>/v1
```

### 7.2 Response shape
```ts
// success
{ "ok": true, "data": <T>, "meta"?: { ... } }

// error
{ "ok": false, "error": { "code": "PRODUCT_NOT_FOUND", "message": "..." } }
```

### 7.3 ຕົວຢ່າງ endpoints
```
GET    /products?search=&category=&cursor=
POST   /products
GET    /products/:sku
PATCH  /products/:sku
DELETE /products/:sku

POST   /products/:sku/image-upload-url   → ສົ່ງ S3 presigned URL

POST   /sales                            → ສ້າງບິນ (transaction)
GET    /sales?date=2026-06-18
GET    /sales/:saleId

GET    /reports/daily?date=...
GET    /reports/sales-summary?from=&to=
```

### 7.4 Pagination
ໃຊ້ cursor-based: ສົ່ງກັບ `nextCursor` (base64 ຂອງ `LastEvaluatedKey`).

### 7.5 Auth
- ທຸກ endpoint (ຍົກເວັ້ນ `/auth/*`) ຕ້ອງ `Authorization: Bearer <jwt>`
- ກວດສິດທິໃນ middleware ກ່ອນ handler logic

---

## 8. UI / UX Guidelines

### 8.1 Responsive Breakpoints (Tailwind defaults)
- `sm` 640px → phone landscape
- `md` 768px → tablet
- `lg` 1024px → iPad / small laptop
- `xl` 1280px → notebook
- `2xl` 1536px → desktop

### 8.2 Layout
- **Desktop / Tablet landscape**: Sidebar ຊ້າຍ (collapsible) + Topbar + Main
- **Tablet portrait**: Sidebar drawer (off-canvas) + Topbar
- **Phone**: Bottom navigation bar (5 icons) + Topbar minimal

### 8.3 Component principles
- Touch target ຕ່ຳສຸດ **44×44px** (iOS HIG)
- ໃຊ້ `rounded-2xl` ສຳລັບ cards, `rounded-xl` ສຳລັບ inputs / buttons
- Shadow ບາງໆ: `shadow-sm` ຫຼື `shadow-[0_2px_8px_rgba(57,88,134,0.08)]`
- Spacing scale: 4 / 8 / 12 / 16 / 24 / 32 px
- Animations ສັ້ນ (150–250ms), ໃຊ້ `transition-colors`, `transition-transform`

### 8.4 ໂຕອັກສອນ
- ພາສາລາວ: **Noto Sans Lao**
- ພາສາອັງກິດ / ຕົວເລກ: **Inter**
- ຂະໜາດ: `text-sm` (14px) ເປັນ default, headings `text-xl` ຫາ `text-3xl`

### 8.5 Forms
- Validation real-time ດ້ວຍ Zod + React Hook Form
- Error message ໃຕ້ field, ສີ `text-red-600`
- Required indicator: `*` ສີ `text-red-500`

---

## 9. Coding Conventions

### 9.1 ທົ່ວໄປ
- TypeScript **strict mode**, `noImplicitAny`, `strictNullChecks`
- ESLint + Prettier (config ໃນ root)
- ຫ້າມ `any` — ໃຊ້ `unknown` + type guard
- ໃຊ້ `const` ເປັນຫຼັກ, `let` ເມື່ອຈຳເປັນ
- ໄຟລ໌ < 300 ແຖວ ຕໍ່ໄຟລ໌ (split ຖ້າເກີນ)

### 9.2 Naming
- Files: `kebab-case.ts` (`product-list.tsx`)
- Components: `PascalCase`
- Functions / variables: `camelCase`
- Constants: `SCREAMING_SNAKE_CASE`
- Types / Interfaces: `PascalCase` (ບໍ່ໃຊ້ prefix `I`)

### 9.3 React
- ໃຊ້ function components + hooks ເທົ່ານັ້ນ
- Custom hooks ຂຶ້ນຕົ້ນດ້ວຍ `use`
- ໜຶ່ງ component ຕໍ່ໄຟລ໌ (ຍົກເວັ້ນ sub-component ນ້ອຍ)
- ໃຊ້ `React.memo` ສະເພາະທີ່ປ່ຽນແປງຫຼາຍ
- Server state → **TanStack Query**, Client state → **Zustand**

### 9.4 Lambda
- 1 handler = 1 function = 1 ໄຟລ໌
- Handler ບໍ່ຄວນຍາວເກີນ ~50 ແຖວ — logic ໄປຢູ່ `services/`
- Cold start: ປະກາດ DynamoDB client **ນອກ** handler function
- ໃຊ້ middleware pattern (auth, validate, errorHandler)

### 9.5 Error Handling
- Custom error class: `AppError(code, message, statusCode)`
- ສຸດທ້າຍ wrap ດ້ວຍ global error handler → response ມາດຕະຖານ

---

## 10. Security

- 🔒 **JWT verify** ທຸກ request (ຍົກເວັ້ນ public endpoints)
- 🔒 Multi-tenant isolation: ກວດ `tenantId` ໃນ JWT ⇄ key prefix ທຸກຄັ້ງ
- 🔒 Validate input ດ້ວຍ **Zod** ກ່ອນແຕະ DB
- 🔒 S3: presigned URL ມີ expiry ≤ 5 ນາທີ
- 🔒 ບໍ່ log ຂໍ້ມູນສ່ວນຕົວ (ເບີໂທ, password)
- 🔒 Rate limit ຜ່ານ API Gateway usage plan
- 🔒 HTTPS only, HSTS enabled
- 🔒 CORS: allowlist domain ສະເພາະ

---

## 11. Testing

| ປະເພດ | ເຄື່ອງມື |
|---|---|
| Unit (FE) | Vitest + React Testing Library |
| Unit (BE) | Vitest |
| E2E | Playwright |
| DynamoDB local | `amazon/dynamodb-local` (Docker) |

- ທຸກ PR ຕ້ອງ pass test ກ່ອນ merge
- Coverage ເປົ້າ ≥ 70% ໃນ services / repositories

---

## 12. ຄຳສັ່ງສຳຄັນ (Commands)

### Frontend
```bash
cd frontend
pnpm install
pnpm dev           # ເປີດ dev server (Vite)
pnpm build         # build production
pnpm preview       # preview build
pnpm lint
pnpm test
```

### Backend
```bash
cd backend
pnpm install
pnpm build
pnpm test
sam local start-api     # ຫຼື serverless offline
sam deploy --guided     # ຄັ້ງທຳອິດ
sam deploy              # ຫຼັງຈາກນັ້ນ
```

---

## 13. Git Workflow

- Branch: `main` (prod), `develop` (staging), `feature/*`, `fix/*`, `hotfix/*`
- Commit ໃຊ້ **Conventional Commits**:
  - `feat(pos): add hold-bill feature`
  - `fix(inventory): correct stock calculation`
  - `chore(deps): bump vite to 5.4`
- PR ຕ້ອງມີ: ຄຳອະທິບາຍ, screenshots (FE), checklist test

---

## 14. ສິ່ງທີ່ AI Agent ຄວນເຮັດ / ບໍ່ຄວນເຮັດ

### ✅ ຄວນເຮັດ
- ອ່ານ `AGENTS.md` ກ່ອນເລີ່ມຕົ້ນທຸກຄັ້ງ
- ໃຊ້ palette ສີ brand ທີ່ກຳນົດໄວ້ເທົ່ານັ້ນ
- ຮັກສາ single-table design ໃນ DynamoDB
- ສ້າງ Zod schema ກ່ອນຂຽນ handler
- ຂຽນ JSDoc ໃຫ້ public function
- ໃຊ້ shared types ໃນໂຟນເດີ `shared/`

### ❌ ບໍ່ຄວນເຮັດ
- ບໍ່ສ້າງຕາຕະລາງ DynamoDB ໃໝ່ (ໃຊ້ table ດຽວ)
- ບໍ່ໃຊ້ `Scan` ໃນ production code
- ບໍ່ hardcode tenantId, region, bucket name → ໃຊ້ env variables
- ບໍ່ commit ໄຟລ໌ `.env`, AWS keys, ຫຼື secrets
- ບໍ່ໃຊ້ inline styles ຫຼື CSS module — ໃຊ້ Tailwind ເທົ່ານັ້ນ
- ບໍ່ໃຊ້ library state mgmt ອື່ນ (Redux, Recoil) ນອກຈາກ Zustand
- ບໍ່ໃຊ້ `any` ໂດຍບໍ່ມີເຫດຜົນທີ່ຈະແຈ້ງ

---

## 15. Environment Variables

### Frontend (`.env`)
```
VITE_API_BASE_URL=
VITE_COGNITO_USER_POOL_ID=
VITE_COGNITO_CLIENT_ID=
VITE_AWS_REGION=ap-southeast-1
VITE_S3_PUBLIC_CDN=
```

### Backend (Lambda env)
```
TABLE_NAME=PosTable
S3_BUCKET=pos-assets-prod
AWS_REGION=ap-southeast-1
COGNITO_USER_POOL_ID=
COGNITO_CLIENT_ID=
JWT_ISSUER=
LOG_LEVEL=info
```

---

## 16. Deployment

- **Frontend** → S3 + CloudFront (static hosting), domain: `app.<domain>`
- **Backend** → AWS SAM / CDK deploy ໄປ Lambda + API Gateway, domain: `api.<domain>`
- **CI/CD** → GitHub Actions
  - PR → run lint + test
  - Merge to `develop` → deploy staging
  - Tag `v*.*.*` → deploy production (manual approval)

---

## 17. ການອອກໃບເກັບເງິນ (Receipt)

- **Thermal 80mm** → ສ້າງ HTML template, ໃຊ້ window.print() + CSS `@page { size: 80mm auto; }`
- **A4 PDF** → backend ໃຊ້ `pdfkit` ຫຼື `puppeteer-core` + chromium layer, save ໄປ S3, return presigned URL
- ໃບເກັບເງິນຕ້ອງມີ: ໂລໂກຮ້ານ, ເລກບິນ, ວັນເວລາ, ລາຍການ, VAT, ລວມ, ວິທີຊຳລະ, ຜູ້ຂາຍ

---

## 18. ການເລີ່ມຕົ້ນໂຄງການໃໝ່ (Bootstrap Checklist)

- [ ] Init monorepo (pnpm workspaces)
- [ ] Setup `frontend/` ດ້ວຍ `pnpm create vite@latest`
- [ ] ຕິດຕັ້ງ Tailwind + config palette ດ້ານເທິງ
- [ ] Setup `backend/` ດ້ວຍ SAM init
- [ ] ສ້າງ DynamoDB table `PosTable` ກັບ GSI1, GSI2
- [ ] ສ້າງ S3 bucket + CloudFront
- [ ] ສ້າງ Cognito User Pool
- [ ] Setup CI/CD (GitHub Actions)
- [ ] ສ້າງ seed data (categories, sample products)

---

> 📝 ໄຟລ໌ນີ້ເປັນ **single source of truth** ສຳລັບ AI agents ແລະ ນັກພັດທະນາ. ຫາກມີການປ່ຽນແປງ stack, design tokens, ຫຼື access pattern → ອັບເດດໄຟລ໌ນີ້ກ່ອນ.
