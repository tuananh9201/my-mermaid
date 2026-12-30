export const SAMPLES = [
  {
    id: 'flowchart',
    label: 'Flowchart',
    title: 'Order Fulfillment Pipeline',
    code: `flowchart LR
    A[Customer Order] --> B{In Stock?}
    B -- Yes --> C[Reserve Inventory]
    B -- No --> D[Trigger Backorder]
    C --> E[Charge Payment]
    E --> F((Ship Package))
    D --> G[Notify ETA]

    style E fill:#fdf2ef,stroke:#bf4520,stroke-width:1.5px`,
  },
  {
    id: 'sequence',
    label: 'Sequence',
    title: 'Bearer Token Refresh on 401',
    code: `sequenceDiagram
    participant C as Client App
    participant A as API Gateway
    participant Auth as Auth Service

    C->>A: GET /v1/orders (Bearer expired)
    A-->>C: 401 Unauthorized
    C->>Auth: POST /oauth/token (refresh_token)
    Auth-->>C: 200 OK (new access_token)
    C->>A: GET /v1/orders (Bearer fresh)
    A-->>C: 200 OK (orders payload)`,
  },
  {
    id: 'architecture',
    label: 'Architecture',
    title: 'Core Web Application Topology',
    code: `flowchart TB
    subgraph Client
      Web[Web SPA]
      Mobile[Mobile App]
    end

    subgraph Edge
      CDN[CDN & WAF]
      GW[API Gateway]
    end

    subgraph Services
      Core[Core API]
      Worker[Async Worker]
    end

    subgraph Data
      PG[(PostgreSQL)]
      Redis[(Redis Cache)]
    end

    Web --> CDN --> GW
    Mobile --> GW
    GW --> Core
    Core --> Redis
    Core --> PG
    Core -. jobs .-> Worker --> PG

    style GW fill:#fdf2ef,stroke:#bf4520,stroke-width:1.5px`,
  },
  {
    id: 'er',
    label: 'ER Diagram',
    title: 'Subscription Billing Schema',
    code: `erDiagram
    CUSTOMER ||--o{ SUBSCRIPTION : holds
    PLAN ||--o{ SUBSCRIPTION : defines
    SUBSCRIPTION ||--o{ INVOICE : generates
    INVOICE ||--|{ LINE_ITEM : contains

    CUSTOMER {
      uuid id PK
      string email
      string company
    }
    PLAN {
      uuid id PK
      string name
      int price_cents
    }
    SUBSCRIPTION {
      uuid id PK
      string status
      date renewal_at
    }
    INVOICE {
      uuid id PK
      int total_cents
      string state
    }`,
  },
  {
    id: 'quadrant',
    label: 'Quadrant',
    title: 'Q2 Roadmap — Impact vs Effort',
    code: `quadrantChart
    title Q2 Initiatives
    x-axis Low Effort --> High Effort
    y-axis Low Impact --> High Impact
    quadrant-1 Strategic Bets
    quadrant-2 Quick Wins
    quadrant-3 Fill-ins
    quadrant-4 Reconsider
    SSO Login: [0.28, 0.82]
    CSV Export: [0.22, 0.68]
    Mobile Offline: [0.78, 0.88]
    Dark Mode: [0.35, 0.42]
    Custom Billing: [0.82, 0.35]`,
  },
  {
    id: 'git',
    label: 'Git Graph',
    title: 'Release Branching Workflow',
    code: `gitGraph
    commit id: "init"
    commit id: "v1.0" tag: "v1.0"
    branch feat/export
    checkout feat/export
    commit id: "png-encoder"
    commit id: "clipboard-api"
    checkout main
    merge feat/export id: "merge-export" tag: "v1.1"
    commit id: "polish"`,
  },
];
