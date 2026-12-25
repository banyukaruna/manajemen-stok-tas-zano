\# Implementation Roadmap

- \[ \] \*\*Phase 1: Project Setup & Auth API\*\*
  - Initialize Next.js (TypeScript, Tailwind CSS) and install \`@supabase/supabase-js\` and

\`lucide-react\`.

- Create \`.env.local.example\` with \`NEXT_PUBLIC_SUPABASE_URL\`,

\`NEXT_PUBLIC_SUPABASE_ANON_KEY\`, and \`APP_ACCESS_PIN\`.

- Configure \`netlify.toml\` for Next.js deployment.
- Create \`src/app/api/verify-pin/route.ts\` to verify the shared PIN against

\`process.env.APP_ACCESS_PIN\`.

- \[ \] \*\*Phase 2: Types & Supabase Client\*\*
  - Create \`src/types/inventory.ts\` with \`ColorVariant\` and \`Product\` interfaces.
  - Create \`src/lib/supabase.ts\` with helper functions for CRUD operations on \`products\`, client-side image compression + upload to \`product-images\`, and realtime subscription.
- \[ \] \*\*Phase 3: UI Components (Strict 3-Color Theme & Fixed Proportions)\*\*
  - Build \`PinLogin.tsx\` (black screen, centered golden-brown gradient card with "Zano Production" title, white text).
  - Build \`AddProductPlaceholder.tsx\` (matching height \`h-28 sm:h-36 lg:h-44\`, black background, golden-brown dashed border rectangular card with centered white \`+\` icon).
  - Build \`ColorVariantManager.tsx\` (selectable color pills + single unified \`-\` / numeric input /

\`+\` stock control box that dynamically displays and updates the stock of the currently selected color).

- - Build \`ProductCard.tsx\` (Fixed height matching the 1:1 square left photo \`w-28 h-28 sm:w-36 sm:h-36 lg:w-44 lg:h-44\`; golden-brown gradient card; Center: editable white product name + \`ColorVariantManager\`; Top-Right: three-dots menu with "Hapus" option; Bottom-Right: high-contrast \`Total: X\` badge).
- \[ \] \*\*Phase 4: Main Page & Realtime Sync\*\*
  - Assemble \`src/app/page.tsx\` with centered "Zano Production" header, \`PinLogin\`, search/ filter bar, product list, \`AddProductPlaceholder\`, optimistic updates, and Supabase Realtime sync.
  - Verify \`npm run build\` succeeds without TypeScript or ESLint errors.