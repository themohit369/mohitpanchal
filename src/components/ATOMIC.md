# Atomic Design map

## Atoms
Button (ChamferButton), chip, input, label, card surface, icon (BrandIcons),
portrait frame (PortraitFrame), responsive image (ResponsiveImage).

## Molecules
Project card + collection toggle (ProjectCollection), testimonial selector
(TestimonialsCarousel), tech-stack filter chips (TechStackSection),
experience row (ExperienceTimeline), toast (Toast).

## Organisms
Header, Footer, AccessibilityDrawer, InspectOverlay, CloudBackground,
AmbientSound, AtomicAssembler, LawsInteractiveDemos.

## Templates / Pages
src/pages/* — Home, Work, CaseStudy, About, LawsOfUx, AtomicDesign,
LegalNotice, PrivacyPolicy, OwnerDashboard (Vault), NotFound.

Tokens live in src/index.css (Geist). Dashboard controls shape, radius
and colours; atoms read the tokens, never hardcode a second value.
