# PRD & Tech Spec Generator

Cursor AI를 활용한 전문적인 Product Requirements Document (PRD)와 Technical Specification 자동 생성 시스템입니다.

## 개요

이 프로젝트는 Cursor의 Agent Rules 기능을 활용하여, 대화형으로 PRD와 Tech Spec 문서를 작성하고 실제 구현까지 지원하는 완전한 개발 워크플로우를 제공합니다.

## 주요 특징

### 3단계 워크플로우

1. **기획** (Product Manager Agent) → PRD 생성
2. **설계** (Tech Spec Manager Agent) → Tech Spec 생성
3. **구현** (Developer Agent) → 실제 코드 구현

### 핵심 강점

-   **단순성 우선**: 복잡한 기술보다 단순하고 명확한 해결책 제안
-   **문서 기반 개발**: PRD와 Tech Spec을 철저히 따르는 일관된 개발
-   **점진적 접근**: 한 번에 하나씩, 완성도 있게 구현
-   **실무 수준**: 바로 사용 가능한 수준의 문서와 코드

## 프로젝트 구조

```
prd-tech-spec-generator/
├── .cursor/
│   └── rules/
│       ├── agents/
│       │   ├── product-manager.mdc      # PRD 작성 에이전트
│       │   ├── tech-spec-manager.mdc    # Tech Spec 작성 에이전트
│       │   └── developer.mdc            # 개발 에이전트
│       ├── templates/
│       │   ├── prd-template.md          # PRD 템플릿
│       │   └── tech-spec-template.md    # Tech Spec 템플릿
│       └── index.mdc                    # 마스터 인덱스
├── docs/
│   ├── prd/                             # 생성된 PRD 문서
│   └── tech-spec/                       # 생성된 Tech Spec 문서
└── README.md
```

## 사용 가능한 에이전트

### 1. Product Manager Agent

**용도**: PRD(Product Requirements Document) 작성

**활성화**:

```
@.cursor/rules/agents/product-manager.mdc

새 프로젝트의 PRD를 작성해주세요.
프로젝트: [프로젝트 설명]
```

**특징**:

-   대화형 PRD 작성 (단계별 질문)
-   Epic 자동 생성
-   FR/NFR 형식의 구조화된 요구사항
-   실무 수준의 구체적인 내용

**출력**: `docs/prd/[프로젝트명]-prd.md`

### 2. Tech Spec Manager Agent

**용도**: Technical Specification 작성

**활성화**:

```
@.cursor/rules/agents/tech-spec-manager.mdc

위 PRD를 기반으로 Tech Spec을 작성해주세요.
```

**특징**:

-   PRD 기반 기술 명세서 작성
-   간소화된 8개 섹션 구조
-   기술 단순성 최우선
-   실제 구현 가능한 수준

**출력**: `docs/tech-spec/[프로젝트명]-tech-spec.md`

### 3. Developer Agent

**용도**: PRD와 Tech Spec 기반 실제 구현

**활성화**:

```
@.cursor/rules/agents/developer.mdc

PRD: @docs/prd/[프로젝트명]-prd.md
Tech Spec: @docs/tech-spec/[프로젝트명]-tech-spec.md

[기능명]을 구현해주세요.
```

**특징**:

-   PRD와 Tech Spec 철저히 준수
-   단순하고 명확한 코드
-   점진적 개발 방식
-   테스트 가능한 구조

## 빠른 시작

### Step 1: PRD 생성

```
@.cursor/rules/agents/product-manager.mdc

QR 코드 생성 서비스의 PRD를 작성해주세요.
```

Product Manager Agent가 순차적으로 질문합니다:

1. **목표 및 배경**

    - 프로젝트 목표 3-5개
    - 배경 컨텍스트

2. **요구사항**

    - 기능 요구사항 (FR001, FR002...)
    - 비기능 요구사항 (NFR001, NFR002...)

3. **사용자 여정**

    - 2-3개의 주요 여정
    - 각 여정의 단계별 흐름

4. **UX/UI 디자인**

    - UX 디자인 원칙 4개
    - 플랫폼 및 핵심 화면
    - 주요 UI 요소 및 인터랙션

5. **Epic 및 범위**
    - Epic 자동 생성
    - Out of Scope 정의

### Step 2: Tech Spec 생성

```
@.cursor/rules/agents/tech-spec-manager.mdc

위 PRD를 기반으로 Tech Spec을 작성해주세요.
```

Tech Spec Manager가 8개 섹션을 작성합니다:

1. **Source Tree Structure** - 프로젝트 디렉토리 구조
2. **Technical Approach** - 시스템 아키텍처 개요
3. **Implementation Stack** - 기술 스택 선택 및 이유
4. **Technical Details** - 데이터 모델, API, 상태 관리
5. **Development Setup** - 개발 환경 설정
6. **Implementation Guide** - 단계별 구현 가이드
7. **Testing Approach** - 테스트 전략
8. **Deployment Strategy** - 배포 전략

### Step 3: 기능 구현

```
@.cursor/rules/agents/developer.mdc

PRD: @docs/prd/qr-generator-prd.md
Tech Spec: @docs/tech-spec/qr-generator-tech-spec.md

QR 코드 생성 기능을 구현해주세요.
```

Developer Agent가 문서 기반으로 개발합니다:

1. 문서 확인 및 이해
2. 범위 확인
3. 단계별 구현
4. 검증

## PRD 템플릿 구조

```markdown
# {{project_name}} Product Requirements Document (PRD)

## 목표 및 배경 컨텍스트

-   목표 3-5개
-   배경 컨텍스트 (문제, 해결책, 타겟)

## 요구사항

### 기능 요구사항 (Functional Requirements)

-   FR001, FR002... (기능 그룹별)

### 비기능 요구사항 (Non-Functional Requirements)

-   NFR001, NFR002... (성능, 호환성, 보안)

## 사용자 여정 (User Journeys)

-   여정 1: [제목] (5-7단계)
-   여정 2: [제목] (5-7단계)

## UX 디자인 원칙

-   핵심 원칙 4개 (이름 + 설명)
-   플랫폼 및 화면
-   디자인 제약사항

## UI 디자인 목표

-   주요 UI 요소 3개
-   인터랙션 패턴 4개

## Epic 목록

-   Epic 1-3: 제목, 목표, 예상 스토리 수

## 범위 외 (Out of Scope)

-   제외되는 기능
-   지원하지 않는 플랫폼
-   기술적 제약
```

## Tech Spec 템플릿 구조

```markdown
# {{project_name}} - Technical Specification

## Source Tree Structure

-   디렉토리 구조 및 설명

## Technical Approach

-   시스템 아키텍처 개요
-   주요 기술적 결정사항

## Implementation Stack

-   기술 스택 (프론트엔드, 백엔드, DB, 인프라)
-   선택 이유 (단순성 관점)

## Technical Details

-   데이터 모델 및 스키마
-   API 설계
-   상태 관리

## Development Setup

-   환경 설정 방법

## Implementation Guide

-   단계별 구현 가이드

## Testing Approach

-   테스트 전략

## Deployment Strategy

-   배포 절차
```

## 핵심 원칙

### 전체 시스템

1. **단순성 최우선**: 복잡한 솔루션보다 단순하고 명확한 접근
2. **문서 기반**: PRD와 Tech Spec을 철저히 따름
3. **점진적 개발**: 한 번에 하나씩 완성도 있게
4. **실무 수준**: 바로 사용 가능한 수준

### Product Manager Agent

-   템플릿 구조 엄격 준수
-   단계별 대화형 작성
-   Epic 자동 생성
-   이모지/감탄사 사용 금지

### Tech Spec Manager Agent

-   PRD 요구사항 기반
-   기술 단순성 우선
-   가벼운 라이브러리 선호
-   YAGNI 원칙 적용

### Developer Agent

-   문서에서 벗어나지 않음
-   명확하고 단순한 코드
-   한글 주석 사용
-   테스트 가능한 구조

## 기술 단순성 가이드라인

### 기술 스택 선택

-   널리 사용되고 검증된 기술
-   최신보다 안정적인 기술
-   학습 곡선이 낮은 기술
-   표준 라이브러리 우선

### 아키텍처 설계

-   모놀리식이 충분하면 마이크로서비스 피하기
-   과도한 계층화 지양
-   명확하고 직관적인 구조
-   YAGNI 원칙

### 복잡도 평가 기준

-   새 팀원 이해 시간
-   유지보수 필요 지식
-   디버깅 용이성
-   코드 변경 영향 범위

## 파일명 규칙

-   PRD: `[프로젝트명]-prd.md` (예: `qr-generator-prd.md`)
-   Tech Spec: `[프로젝트명]-tech-spec.md` (예: `qr-generator-tech-spec.md`)
-   프로젝트명: 소문자와 하이픈(-) 사용

## 활용 예시

### 예시 1: 간단한 투두 앱

```
@.cursor/rules/agents/product-manager.mdc

투두 앱의 PRD를 작성해주세요.
기능: 할 일 추가, 완료 표시, 삭제, 필터링
```

### 예시 2: 복잡한 대시보드

```
@.cursor/rules/agents/tech-spec-manager.mdc

분석 대시보드 PRD를 기반으로 Tech Spec을 작성해주세요.
기술 스택: React, Node.js, PostgreSQL
예상 사용자: 1만명
```

### 예시 3: 기능 구현

```
@.cursor/rules/agents/developer.mdc

PRD와 Tech Spec을 참고하여 사용자 인증 기능을 구현해주세요.
```

## 커스터마이징

### 템플릿 수정

`.cursor/rules/templates/` 디렉토리의 템플릿 파일을 수정할 수 있습니다.

### 에이전트 규칙 수정

`.cursor/rules/agents/` 디렉토리의 에이전트 파일에서 질문 패턴이나 작성 규칙을 수정할 수 있습니다.

### 새 에이전트 추가

동일한 형식으로 새로운 `.mdc` 파일을 생성하여 에이전트를 추가할 수 있습니다.

## 주의사항

1. **템플릿 구조 유지**: 에이전트는 템플릿 구조를 절대 변경하지 않습니다
2. **단계별 진행**: 각 섹션을 순차적으로 작성하며 건너뛰지 않습니다
3. **초안 표시**: 추정된 내용은 "(초안)"으로 명시됩니다
4. **문서 우선**: Developer Agent는 PRD와 Tech Spec에서 벗어나지 않습니다
5. **Out of Scope 준수**: 범위 외 기능은 구현하지 않습니다

## 규칙 유형

모든 에이전트 규칙은 **Manual** 타입 (`alwaysApply: false`)으로 설정되어 있습니다.

-   필요할 때 명시적으로 멘션하여 활성화
-   컨텍스트를 효율적으로 관리
-   `index.mdc`만 `alwaysApply: true`로 항상 참조 가능

## 기술 스택

-   **Cursor AI**: AI 기반 코드 에디터
-   **Agent Rules**: Cursor의 에이전트 규칙 시스템
-   **MDC Format**: Markdown with Context (메타데이터 포함 마크다운)

## 라이선스

MIT License
