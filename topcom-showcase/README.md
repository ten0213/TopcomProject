This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.



# 📘 TopCom Project Manual

이 문서는 **TopCom Showcase** (Frontend)와 **TopCom Server** (Backend)로 구성된 TopCom 프로젝트의 상세 설명서입니다. 노션 등 프로젝트 문서화 도구에 붙여넣어 사용할 수 있도록 작성되었습니다.

---

## 1. 프로젝트 개요 (Overview)

**TopCom**은 삼성전자 공식 홈페이지(Samsung.com/sec)의 디자인과 사용자 경험을 벤치마킹하여 구축된 고품질 E-Commerce 플랫폼입니다. 최신 웹 기술을 활용하여 프리미엄하고 동적인 UI를 제공하며, 강력한 백엔드 시스템을 통해 안정적인 쇼핑몰 기능을 지원합니다.

*   **주요 컨셉**: 프리미엄 미니멀리즘 디자인, 반응형 웹, 글로벌 표준 준수
*   **핵심 기능**: 사용자 인증(JWT), 상품 관리, 장바구니/위시리스트, 주문/결제(PortOne), 관리자 대시보드, 다국어 지원(i18n)

---

## 2. 기술 스택 (Tech Stack)

### 🖥️ Frontend (TopCom Showcase)
최신 **Next.js 16**과 **React 19**를 기반으로 한 고성능 웹 애플리케이션입니다.

*   **Framework**: Next.js 16.1.1 (App Router)
*   **Library**: React 19.2.3, React DOM 19.2.3
*   **Language**: TypeScript 5.x
*   **Styling**: Tailwind CSS 3.4.17 (Custom Design Tokens), Framer Motion (Animations)
*   **State/Data**: Axios, Next-Intl (Internationalization)
*   **Build Tool**: Turbopack (Dev), ESLint 9

### ⚙️ Backend (TopCom Server)
안정적이고 확장 가능한 **Spring Boot 3.4** 기반의 RESTful API 서버입니다.

*   **Framework**: Spring Boot 3.4.1
*   **Language**: Java 21 (LTS)
*   **Database**: H2 Database (Dev/Test), JPA (Hibernate)
*   **Security**: Spring Security, JWT (JSON Web Token) Access/Refresh Token 구조
*   **Build Tool**: Maven
*   **Infrastructure**: Docker, Docker Compose

---

## 3. 프로젝트 구조 (Directory Structure)

### 📂 Frontend Structure (`/topcom-showcase`)
```
topcom-showcase/
├── messages/               # 다국어 번역 파일 (en.json, ko.json)
├── public/                 # 정적 리소스 (이미지, 폰트 등)
├── src/
│   ├── app/                # Next.js App Router 페이지 및 레이아웃
│   │   ├── [locale]/       # 다국어 라우팅 루트
│   │   │   ├── account/    # 마이페이지 (프로필, 주문내역, 위시리스트)
│   │   │   ├── admin/      # 관리자 페이지
│   │   │   ├── cart/       # 장바구니
│   │   │   ├── login/      # 로그인
│   │   │   └── products/   # 상품 상세 및 목록
│   ├── components/         # 재사용 가능한 UI 컴포넌트 (ProductSection, HeroSlider 등)
│   ├── context/            # Context API (AuthContext, CartContext 등)
│   ├── hooks/              # Custom Hooks
│   ├── lib/                # 유틸리티 라이브러리 (axios client 등)
│   ├── services/           # API 통신 로직 (authService, productService 등)
│   ├── styles/             # 전역 스타일 및 Tailwind 설정
│   ├── types/              # TypeScript 타입 정의
│   └── middleware.ts       # 라우팅 미들웨어 (인증, locale 처리)
├── next.config.ts          # Next.js 설정
└── tailwind.config.ts      # Tailwind CSS 디자인 시스템 설정
```

### 📂 Backend Structure (`/topcom-server`)
```
topcom-server/
├── src/main/java/com/topcom/topcom_server/
│   ├── config/             # 설정 클래스 (SecurityConfig, WebConfig 등)
│   ├── controllers/        # REST Controllers (AuthController, ProductController 등)
│   ├── models/             # JPA Entities (User, Product, Order, Wishlist 등)
│   ├── payload/            # DTOs (Request/Response classes)
│   ├── repository/         # JPA Repositories
│   ├── security/           # JWT 및 인증/인가 구현체 (UserDetailsServiceImpl 등)
│   └── services/           # 비즈니스 로직 (UserService, OrderService 등)
├── Dockerfile              # 도커 이미지 빌드 설정
└── pom.xml                 # Maven 의존성 관리
```

---

## 4. 주요 기능 상세 (Key Features)

### 🔐 인증 및 보안 (Authentication & Security)
*   **회원가입/로그인**: 이메일 기반 회원가입, JWT Access/Refresh Token 발급.
*   **Role 관리**: 일반 사용자(USER)와 관리자(ADMIN) 권한 분리.
*   **보안**: 비밀번호 암호화(BCrypt), CORS 설정, 인증 실패 핸들링 (401/403).

### 🛍️ 상품 및 쇼핑 (Commerce)
*   **상품 목록/상세**: 카테고리별 상품 조회, 고화질 이미지 갤러리, 상세 정보 제공.
*   **장바구니 (Cart)**: 로컬 상태와 서버 동기화, 수량 조절, 실시간 합계 계산.
*   **위시리스트 (Wishlist)**: '찜하기' 기능, 마이페이지에서 관리, 하트 인터랙션.
*   **댓글 시스템 (Nested Comments)**: 대댓글(Nested Response) 지원, 계층형 댓글 구조.

### 💳 주문 및 결제 (Order & Payment)
*   **결제 연동**: PortOne(구 아임포트)을 통한 실승인 테스트 결제 구현.
*   **주문 관리**: 주문 내역 조회, 주문 상태 변경, 배송 정보 관리.

### 🛠️ 관리자 시스템 (Admin System)
*   **대시보드**: 사용자 현황, 매출 통계 등 시스템 요약 정보.
*   **사용자 관리**: 회원 목록 조회, 강제 탈퇴(Withdraw), 차단(Ban) 처리.
*   **상품 관리**: 상품 등록, 수정, 삭제, 이미지 업로드.

---

## 5. 실행 방법 (How to Run)

### Backend 실행
```bash
cd topcom-server
./mvnw spring-boot:run
# 또는 Docker 사용 시
docker-compose up -d
```
*   서버는 기본적으로 `http://localhost:8088`에서 실행됩니다.

### Frontend 실행
```bash
cd topcom-showcase
npm install
npm run dev
```
*   클라이언트는 `http://localhost:3000`에서 실행됩니다.

---

## 6. 개발 컨벤션 (Conventions)

*   **Commits**: Conventional Commits 준수 (feat, fix, docs, style, refactor 등)
*   **Styling**: Tailwind 유틸리티 클래스 우선 사용, 복잡한 스타일은 module.css 활용 지양.
*   **Language**: UI 텍스트는 `messages/{locale}.json`을 통한 다국어 처리 필수.
