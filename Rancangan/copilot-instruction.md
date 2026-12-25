\# Project Instructions: Bag Inventory Tracker

\## Tech Stack

- \*\*Framework:\*\* Next.js (App Router) with TypeScript
- \*\*Styling:\*\* Tailwind CSS + Lucide React (icons)
- \*\*Backend & Database:\*\* Supabase (PostgreSQL + Supabase Storage for product images)
- \*\*Deployment Target:\*\* Netlify (\`@netlify/plugin-nextjs\`)

\## Coding Standards

- Always use TypeScript with strict typing (\`interfaces\` / \`types\` in \`src/types/inventory.ts\`).
- Use functional components and React Hooks.
- Implement Optimistic UI updates when incrementing/decrementing variant stock so the interface feels instant, then sync with Supabase.
- Ensure responsive design (mobile-first, works smoothly on smartphones for warehouse/ store staff and desktop).
- Compress images on the client side (e.g., max width 800px, JPEG/WebP quality 0.8) before uploading to Supabase Storage to save bandwidth and storage quota.
- Keep components modular, clean, and well-commented.

\## Color Palette & Contrast Rules (Strict 3-Color Theme)

- \*\*App Background:\*\* Deep Black (\`#0A0A0A\` / \`bg-neutral-950\`).
- \*\*Card / Table Background:\*\* Rich Golden-Brown Gradient (\`bg-gradient-to-br from-\[#3D2812\] via-\[#5C3D1A\] to-\[#785122\]\`) with a subtle metallic gold border (\`border-\[#C59B48\]/40\`). Never use overly bright yellow/gold backgrounds so white text always maintains high WCAG contrast (> 7:1).
- \*\*Primary Text & Icons:\*\* Crisp White (\`#FFFFFF\` / \`text-white\`) and warm off-white (\`#F5F0E6\`) for secondary labels.
- \*\*Interactive Controls (\`+\`, \`-\`, Inputs, Badges):\*\* Dark translucent black (\`bg-black/40 border-\[#C59B48\]/50 text-white\`) so buttons and numbers pop clearly against the golden-brown card.
- \*\*Dashed Add-Product Placeholder:\*\* Black background with golden-brown dashed border (\`border-2 border-dashed border-\[#9E7334\] hover:border-\[#D4AF37\] bg-black/50\`) and white

\`+\` icon.