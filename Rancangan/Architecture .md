\# Application Architecture & User Flow

\## 1. Core Concept & Authentication

A shared, single-workspace inventory management web app for \*\*Zano Production\*\* (a bag business).

- \*\*Shared PIN Login:\*\* Before accessing the main dashboard, users see a clean PIN entry screen featuring the brand title \*\*"Zano Production"\*\*. The app validates the entered PIN against an environment variable (\`APP_ACCESS_PIN\`) via a server API route, storing an authenticated session flag in \`localStorage\`.
- \*\*Shared Live State:\*\* All users who enter the correct PIN share the exact same live database with real-time synchronization.

\## 2. UI, Visual Theme & User Flow

- \*\*Visual Theme:\*\* Luxury dark mode using strictly 3 base colors:
  1. \*\*Black (\`#0A0A0A\`)\*\* for the main page background and input fields.
  2. \*\*Golden-Brown Gradient (\`from-\[#3D2812\] via-\[#5C3D1A\] to-\[#785122\]\`)\*\* for all rectangular product tables/cards, header bar, and PIN login box, ensuring deep enough tones for sharp readability.
  3. \*\*White (\`#FFFFFF\`)\*\* for all typography, numbers, and icons.
- \*\*User Flow:\*\* 4. \*\*PIN Gate (\`PinLogin.tsx\`):\*\* Black screen with a centered golden-brown gradient card displaying \*\*"Zano Production"\*\* at the top, asking for the shared access PIN with white text/ inputs. 5. \*\*Header:\*\* - \*\*Top-Center Brand Title:\*\* Prominent, elegant white typography displaying \*\*"Zano Production"\*\* centered at the top of the header bar. - Below/beside the brand header: Dark search/filter input with white text (filter by product name or color), Grand Total stock badge across all bags, and Lock button. 6. \*\*Product Rectangular Card Layout (\`ProductCard.tsx\`):\*\* - \*\*Fixed Dimensions & Proportions:\*\* - \*\*Left Photo Container:\*\* Fixed \*\*1:1 square aspect ratio\*\* with responsive fixed width & height (\`w-28 h-28\` / \`112px\` on mobile, \`sm:w-36 sm:h-36\` / \`144px\` on tablet, \`lg:w-44 lg:h-44\` / \`176px\` on laptop/desktop) using \`object-cover\` so all product photos look uniform. Clickable to upload/change image. - \*\*Card Vertical Height:\*\* The entire rectangular card's vertical height strictly matches the vertical height of the photo container (\`h-28 sm:h-36 lg:h-44\`), creating a sleek, uniform horizontal row height across all items. - \*\*Center Content Area:\*\* - \*\*Product Name:\*\* White bold inline-editable text input at the top. - \*\*Single-Slot Color Variant Selector (\`ColorVariantManager.tsx\`):\*\* - Horizontal scrollable/compact list of selectable color pills (e.g., "Hitam", "Cokelat", "Maroon") plus a compact \`+\` button to add a new color (and option to delete active color). - Selecting a color highlights that pill (e.g., bright gold/white border) and binds the

\*\*single shared stock control container\*\* right below it (\`-\` button, direct numeric input \`>= 0\`,

\`+\` button) to that active color's stock. This keeps the vertical height compact even with many colors.

- - \*\*Top-Right Three-Dots Menu (\`MoreVertical\` icon):\*\* - Positioned at the top-right corner of the card. Clicking it opens a clean dark dropdown menu containing the \*\*"Hapus"\*\* (Delete) option (with confirmation prompt) to prevent accidental deletion.
    - \*\*Bottom-Right Total Stock Badge:\*\*
      - High-contrast dark pill badge at the bottom-right corner displaying the \*\*Total Stock\*\* for that bag model (sum of all color variant stocks, e.g., \`Total: 24\`).
    7. \*\*Empty / Add State (\`AddProductPlaceholder.tsx\`):\*\*
       - Rectangular shadow box with matching height (\`h-28 sm:h-36 lg:h-44\`), a golden-brown dashed border (\`border-dashed\`) on the black background, and a centered white \`+\` icon.

Clicking it creates a new product card.

\## 3. Folder Structure

- \`src/app/page.tsx\` -> Main inventory board (wrapped by PIN auth check)
- \`src/app/api/verify-pin/route.ts\` -> Endpoint to validate shared PIN securely
- \`src/components/PinLogin.tsx\` -> Shared PIN lock screen with "Zano Production" branding
- \`src/components/ProductCard.tsx\` -> Fixed-height rectangular product row/card with 1:1 photo, 3-dots menu, and bottom-right total badge
- \`src/components/AddProductPlaceholder.tsx\` -> Dashed shadow box with \`+\` button
- \`src/components/ColorVariantManager.tsx\` -> Active color pill selector + single unified stock control (\`-\`, input, \`+\`) for the currently selected color
- \`src/lib/supabase.ts\` -> Supabase client initialization, client-side image compression, & CRUD helpers
- \`src/types/inventory.ts\` -> TypeScript interfaces