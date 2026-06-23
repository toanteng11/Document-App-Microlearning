# 02 - Frontend Foundation Plan

> **Mục đích:** Phân tích chi tiết frontend cần làm trong Sprint 0 để chuẩn bị cho Auth/Profile và các màn hình MVP sau này.  
> **Nguồn:** `../../BA-Documents/09-frontend-implementation/Frontend-Architecture.md`, `../../BA-Documents/09-frontend-implementation/GraphQL-Client-Spec.md`, `../../BA-Documents/09-frontend-implementation/Design-Tokens-Implementation.md`.

---

## 1. Frontend Goal

Frontend trong Sprint 0 cần đạt trạng thái:

- React app boot được.
- Router base hoạt động.
- Providers skeleton có sẵn.
- Apollo Client config sẵn.
- Env frontend rõ.
- Design token/global style baseline có sẵn.
- Folder feature đúng hướng để Sprint 1 code auth.

---

## 2. Frontend Folder Structure

```text
Frontend/
├── src/
│   ├── app/
│   │   ├── App.tsx
│   │   ├── providers.tsx
│   │   ├── router.tsx
│   │   └── layouts/
│   │       ├── PublicLayout.tsx
│   │       ├── AppLayout.tsx
│   │       ├── LearnerLayout.tsx
│   │       ├── InstructorLayout.tsx
│   │       └── AdminLayout.tsx
│   ├── graphql/
│   │   ├── client.ts
│   │   ├── errorMap.ts
│   │   ├── fragments/
│   │   ├── queries/
│   │   └── mutations/
│   ├── features/
│   │   ├── auth/
│   │   ├── catalog/
│   │   ├── learner/
│   │   ├── instructor/
│   │   ├── admin/
│   │   ├── messaging/
│   │   ├── tickets/
│   │   ├── notifications/
│   │   └── profile/
│   ├── routes/
│   ├── shared/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── lib/
│   │   ├── styles/
│   │   │   ├── tokens.css
│   │   │   ├── globals.css
│   │   │   └── utilities.css
│   │   └── utils/
│   └── main.tsx
├── tests/
│   ├── unit/
│   ├── component/
│   └── e2e/
├── .env.example
├── package.json
└── README.md
```

---

## 3. Frontend Tasks

| Task ID | Task | Output | Acceptance Criteria |
|---|---|---|---|
| FE-00-01 | Khởi tạo frontend package | `package.json`, Vite config, tsconfig | `dev`, `build`, `test`, `lint` tồn tại |
| FE-00-02 | Tạo React app shell | `App.tsx`, `main.tsx` | App render không blank |
| FE-00-03 | Tạo router base | `router.tsx` | Có public route, app route placeholder, not-found route |
| FE-00-04 | Tạo layout skeleton | Public/App/Learner/Instructor/Admin layout | Layout render được placeholder |
| FE-00-05 | Tạo providers skeleton | `providers.tsx` | Có ApolloProvider, AuthProvider placeholder, Toast/Theme placeholder nếu dùng |
| FE-00-06 | Tạo Apollo Client config | `graphql/client.ts` | Dùng `VITE_GRAPHQL_URL`, `credentials: "include"` |
| FE-00-07 | Tạo GraphQL error map skeleton | `graphql/errorMap.ts` | Map code phổ biến sang UI message |
| FE-00-08 | Tạo frontend env example | `.env.example` | Có đủ `VITE_*` cần thiết |
| FE-00-09 | Tạo design token baseline | `tokens.css`, `globals.css` | App import style và dùng CSS variables |
| FE-00-10 | Tạo shared component placeholder | Button/Input/Loading/ErrorState placeholder | Có vị trí rõ cho component library |
| FE-00-11 | Tạo API connectivity smoke | Dev utility/page | Frontend có cách kiểm tra GraphQL serverInfo |
| FE-00-12 | Tạo frontend README | Hướng dẫn chạy local | Người mới chạy được frontend |

---

## 4. Frontend Environment Variables

```text
VITE_APP_ENV=local
VITE_APP_BASE_URL=http://localhost:5173
VITE_API_BASE_URL=http://localhost:4000
VITE_GRAPHQL_URL=http://localhost:4000/graphql
VITE_UPLOAD_URL=http://localhost:4000/api/upload
VITE_ENABLE_MOCKS=false
VITE_SENTRY_DSN=
```

Rule:

| Rule | Nội dung |
|---|---|
| FEENV-00-01 | Frontend env không chứa secret |
| FEENV-00-02 | Mọi biến `VITE_*` được xem là public |
| FEENV-00-03 | GraphQL/upload URL lấy từ env, không hard-code |
| FEENV-00-04 | Local phải gọi được backend với credentials include |

---

## 5. Provider Baseline

Provider order đề xuất:

```text
BrowserRouter
  ApolloProvider
    AuthProvider placeholder
      ToastProvider placeholder
        App
```

Sprint 0 chưa cần auth thật, nhưng cần sẵn `AuthProvider` placeholder để Sprint 1 mở rộng.

---

## 6. Router Baseline

| Route | Mục đích Sprint 0 |
|---|---|
| `/` | Public home placeholder |
| `/dev/health` | Dev-only connectivity smoke nếu cần |
| `/app` | Authenticated app shell placeholder |
| `*` | Not found placeholder |

Không cần tạo đủ 37 screens trong Sprint 0.

---

## 7. Apollo Client Baseline

Yêu cầu tối thiểu:

| Hạng mục | Acceptance |
|---|---|
| HTTP link | Dùng `VITE_GRAPHQL_URL` |
| Credentials | `credentials: "include"` |
| Error link | Nhận GraphQL/network error và map cơ bản |
| RequestId future | Chuẩn bị chỗ gắn `X-Request-Id` nếu cần |
| Cache | Default `InMemoryCache` |

---

## 8. Frontend Test Plan Sprint 0

| Test ID | Test | Expected |
|---|---|---|
| FET-00-01 | App render smoke | Không blank screen |
| FET-00-02 | Router not-found | Route không tồn tại render not found |
| FET-00-03 | Apollo client config | Đọc đúng env URL |
| FET-00-04 | Provider smoke | App render trong providers |
| FET-00-05 | Build frontend | Build pass |

---

## 9. Frontend Definition Of Done

- [ ] React/Vite app chạy local.
- [ ] Router base hoạt động.
- [ ] Providers skeleton có sẵn.
- [ ] Apollo Client config hoạt động.
- [ ] `.env.example` đầy đủ và không chứa secret.
- [ ] Design token/global style baseline có sẵn.
- [ ] Shared component folder có cấu trúc rõ.
- [ ] README frontend đủ để dev mới chạy local.
- [ ] Build/lint/test script có sẵn.

---

## 10. Kết Luận

Frontend Sprint 0 không cần hoàn thiện giao diện. Cần tạo app shell đúng, có routing, provider, Apollo, style baseline và cấu trúc feature để Sprint 1 bắt đầu auth/profile mượt mà.
