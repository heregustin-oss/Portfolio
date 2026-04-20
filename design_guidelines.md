# Portfolio Website Design Guidelines

## Design Approach
**Reference-Based Approach**: Drawing inspiration from modern portfolio leaders like Awwwards showcases, Behance portfolios, and Linear's typography sophistication. Focus on clean, professional aesthetics with strategic use of vertical images to create visual distinction.

## Core Design Elements

### Typography
- **Primary Font**: Inter or Manrope (Google Fonts) - modern, clean sans-serif
- **Display/Headings**: 
  - Hero name: text-6xl md:text-7xl lg:text-8xl, font-bold
  - Section headings: text-4xl md:text-5xl, font-semibold
  - Subheadings: text-2xl md:text-3xl, font-medium
- **Body Text**: text-base md:text-lg, leading-relaxed for optimal readability
- **Labels/Meta**: text-sm, font-medium, uppercase tracking-wide

### Layout System
**Spacing Primitives**: Use Tailwind units of 4, 6, 8, 12, 16, 20, 24 for consistent rhythm
- Section padding: py-20 md:py-24 lg:py-32
- Component spacing: gap-8 to gap-12
- Container: max-w-7xl mx-auto px-6 md:px-8

### Component Library

**Hero Section (Full-Width)**
- Split layout: Left 40% for text content, Right 60% for 9:16 image gallery
- Text area: Name, intro paragraph (2-3 lines max), CTA buttons for contact/resume download
- Image gallery: Masonry or horizontal scroll carousel of 9:16 portrait images
- Images displayed at h-96 md:h-[600px] with object-cover
- Subtle parallax scroll effect on images (minimal animation)

**Navigation (Fixed Top)**
- Transparent/blur backdrop when scrolling
- Logo/Name on left, navigation links center, admin link (when logged in) on right
- Smooth scroll to sections
- Mobile: Hamburger menu with slide-in panel

**Articles/Blog Section**
- Grid layout: grid-cols-1 md:grid-cols-2 lg:grid-cols-3
- Each article card: 9:16 featured image, title, excerpt, read time, date
- Card hover: subtle lift (translate-y-1) and shadow
- Full article view: Hero 9:16 image, content with multiple embedded 9:16 images in reading flow

**Skills Section**
- Category-based grouping (Frontend, Backend, Tools, etc.)
- Visual representation: Pill-style tags with proficiency indicators (bars or percentages)
- Layout: 2-3 column grid on desktop, single column mobile

**Projects Showcase**
- Bento-style grid (varied sizes) or standard card grid
- Each project: Featured image, title, description, tech stack tags, links (Live/GitHub)
- Hover: Image scale effect and overlay with "View Project" CTA

**Contact Section**
- Two-column: Left - contact form, Right - direct contact methods
- Working links:
  - Email: mailto: with styled button/link
  - Phone: tel: protocol
  - Social icons: GitHub, LinkedIn, Twitter (Icon + handle)
- Download Resume button: Triggers PDF generation with styled icon

**Footer**
- Single row: Copyright, quick links, social icons
- Subtle divider above footer
- Padding: py-12

**Admin Panel**
- Sidebar navigation: Dashboard, Profile, Articles, Projects, Skills, Media Library
- Main content area: Forms with clear labels, image upload with preview
- CRUD tables with inline edit/delete actions
- Profile photo upload: Circular preview with replace button
- Article editor: Rich text editor (TipTap or similar) with 9:16 image insertion
- Save/Cancel buttons: Fixed bottom bar or top-right placement

### Images

**Hero Section Images**:
- Multiple 9:16 portrait images showcasing personality/work environment
- Professional photos: workspace, creative process, lifestyle shots
- Displayed in horizontal scrolling carousel or vertical masonry grid
- Each image: rounded-lg, shadow-lg

**Profile Photo**:
- Circular crop, used in navigation/admin panel and PDF resume
- Size: 200x200px minimum resolution

**Article Images**:
- 9:16 featured image for each article card
- Multiple 9:16 images within article content for visual storytelling
- All images: rounded-lg with subtle shadow

**Project Images**:
- 16:9 or square format for project showcase
- Screenshots, mockups, or product photos

### PDF Resume Styling
- Clean, ATS-friendly layout with visual hierarchy
- Header: Profile photo (circular, 80x80px), name, contact info with icons
- Sections: Experience, Education, Skills (categorized), Projects
- Typography: Professional serif (Merriweather) or sans-serif (Inter)
- Accent elements: Subtle borders, section dividers
- Page size: A4, adequate margins (0.75in)

### Animations & Transitions
Use sparingly for polish:
- Page transitions: Fade-in on mount
- Scroll animations: Fade-in-up for sections (Intersection Observer)
- Image hover: Scale 1.05, smooth transform
- Button hover: Slight lift, shadow increase
- No distracting parallax or complex scroll-driven animations

### Responsive Breakpoints
- Mobile: < 768px - Single column, stacked layout
- Tablet: 768px - 1024px - 2-column grids
- Desktop: > 1024px - Full multi-column layouts

### Design Principles
1. **Hierarchy**: Clear visual distinction between hero, sections, and content
2. **Whitespace**: Generous padding and spacing for breathing room
3. **Consistency**: Unified spacing, typography, and component patterns
4. **Professionalism**: Clean, polished aesthetic suitable for career advancement