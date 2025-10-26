# Design Guidelines: AI-Powered Outfit Suggestion System

## Design Approach

**Selected Approach:** Reference-Based Design inspired by Pinterest (visual organization), Instagram (image-centric displays), and modern wardrobe apps like Cladwell

**Key Design Principles:**
- Image-first interface prioritizing visual browsing
- Efficient categorization with clean, scannable layouts
- Mobile-responsive wardrobe management
- Seamless upload and tagging experience

## Core Design Elements

### Typography

**Font Families:**
- Primary: Inter (via Google Fonts) - clean, modern sans-serif for UI elements
- Accent: Playfair Display (via Google Fonts) - elegant serif for headings and featured content

**Type Scale:**
- Hero/Page Titles: text-4xl to text-6xl, font-bold
- Section Headers: text-2xl to text-3xl, font-semibold
- Card Titles: text-lg, font-medium
- Body Text: text-base, font-normal
- Metadata/Labels: text-sm, font-medium
- Captions: text-xs, font-normal

### Layout System

**Spacing Primitives:** Consistently use Tailwind units of **2, 4, 6, 8, and 12** (e.g., p-4, m-8, gap-6, space-y-12)

**Container Strategy:**
- Max-width containers: max-w-7xl for main content areas
- Full-width sections for immersive experiences
- Responsive padding: px-4 (mobile), px-6 (tablet), px-8 (desktop)

**Grid System:**
- Wardrobe Grid: grid-cols-2 (mobile), grid-cols-3 (tablet), grid-cols-4 or grid-cols-5 (desktop)
- Outfit Display: grid-cols-1 (mobile), grid-cols-2 (desktop)
- Category Filters: Horizontal scroll on mobile, grid on desktop

## Component Library

### Navigation
**Main Navigation Bar:**
- Fixed top position with backdrop-blur effect
- Logo left, primary navigation center, user profile/upload button right
- Navigation items: My Wardrobe, Outfits, Suggestions, Upload
- Mobile: Hamburger menu with slide-out drawer

### Wardrobe Management Interface

**Garment Cards:**
- Square aspect ratio (1:1) for consistent grid
- Image fills entire card with subtle hover scale effect (scale-105)
- Overlay gradient on hover revealing metadata
- Quick action buttons: Edit, Delete, View Details
- Corner badge for garment type (e.g., "Top", "Bottom")

**Filter Bar:**
- Sticky horizontal bar below navigation
- Chip-style filter buttons with counts (e.g., "Tops (24)")
- Categories: All, Tops, Bottoms, Dresses, Outerwear, Shoes, Accessories
- Advanced filters dropdown: Color, Formality, Pattern, Season

**Empty States:**
- Large icon (use Heroicons)
- Encouraging headline
- Descriptive text
- Prominent CTA button

### Upload Experience

**Upload Interface:**
- Drag-and-drop zone with dashed border
- Large upload icon centered
- File input trigger on click
- Multiple file support with preview thumbnails
- Progress indicators during upload

**Garment Classification Form:**
- Two-column layout (image preview left, form right on desktop)
- Single column stack on mobile
- Pre-filled AI suggestions with edit capability
- Dropdown selects for: Type, Color, Pattern, Formality, Season
- Optional text area for notes
- Save and "Save & Add Another" buttons

### Outfit Suggestions

**Outfit Cards:**
- Vertical layout showing complete outfit
- Stacked or side-by-side garment images
- Outfit title and occasion tag
- "Why this works" explanation snippet
- Action buttons: Save Outfit, Mark as Worn, Shuffle Item

**Suggestion Generator:**
- Context input panel: Occasion, Weather, Dress Code
- Slider controls for formality level
- "Generate Outfits" primary CTA
- Display 3-6 outfit options in responsive grid

### Dashboard/Home View

**Layout Sections:**
1. **Hero Section** (h-auto, py-12):
   - Welcome message with user's name
   - Quick stats cards: Total Items, Outfits Saved, Days Since Upload
   - Primary CTA: "Upload New Items"

2. **Recently Added** (py-8):
   - Horizontal scroll carousel of latest uploads
   - "View All" link

3. **Suggested Outfits for Today** (py-8):
   - 2-3 outfit cards based on calendar/weather
   - Regenerate button

4. **Wardrobe Insights** (py-8):
   - Visual charts showing color distribution, most worn items
   - Category breakdown

### Detail Views

**Garment Detail Modal:**
- Large image viewer (swipeable for multiple photos)
- Metadata display in structured format
- Wear history timeline
- "Featured in X outfits" section
- Edit and Delete options

**Outfit Detail View:**
- Full-screen layout showcasing complete outfit
- Individual garment cards that link to detail views
- Occasion and notes
- Share button for social media

## Icons & Assets

**Icon Library:** Heroicons (via CDN)

**Key Icons Needed:**
- Upload: arrow-up-tray
- Filter: funnel
- Settings: cog-6-tooth
- Add: plus
- Edit: pencil
- Delete: trash
- View: eye
- Shirt: <!-- CUSTOM ICON: shirt outline -->
- Pants: <!-- CUSTOM ICON: pants outline -->

**Images:**

**Hero Section Image:**
- Location: Dashboard hero background (if implemented as full-width banner)
- Description: Subtle, blurred lifestyle image of organized closet or fashion styling, used as background with dark overlay for text readability
- Treatment: Low opacity overlay, blur effect

**Empty State Illustrations:**
- Location: Empty wardrobe view, no outfits saved
- Description: Simple, friendly illustration of empty hanger or wardrobe icon
- Style: Line art, minimalist

**Placeholder Images:**
- All garment cards use image placeholders until user uploads
- Generic clothing silhouettes for different categories

## Responsive Behavior

**Breakpoints:**
- Mobile: < 768px (single column, bottom navigation)
- Tablet: 768px - 1024px (2-3 column grids)
- Desktop: > 1024px (4-5 column grids, sidebar navigation)

**Mobile-Specific:**
- Bottom tab navigation replacing top navbar
- Simplified filter chips with "More Filters" modal
- Full-screen upload and detail views
- Touch-optimized card sizes (minimum 44px touch targets)

## Interaction Patterns

**Micro-interactions (Use Sparingly):**
- Card hover states: subtle shadow increase, scale effect
- Button press: slight scale down (scale-95)
- Success feedback: checkmark animation after save
- Loading states: skeleton screens for content, spinner for actions

**Navigation Flow:**
1. Dashboard → Upload → Classification → Wardrobe
2. Wardrobe → Detail View → Edit
3. Dashboard → Outfit Suggestions → Outfit Detail → Save

## Accessibility Standards

- Minimum contrast ratio: 4.5:1 for text
- Focus indicators on all interactive elements (ring-2 ring-offset-2)
- Alt text for all garment images
- Keyboard navigation support throughout
- ARIA labels for icon buttons
- Form labels properly associated with inputs
- Skip navigation link for keyboard users

---

**Design Philosophy:** Create a visually stunning, Pinterest-meets-personal-stylist experience that makes wardrobe management delightful. Prioritize large, beautiful imagery while maintaining efficient navigation and powerful functionality. Every interaction should feel smooth and purposeful, reinforcing the AI's intelligence while keeping the user in control.