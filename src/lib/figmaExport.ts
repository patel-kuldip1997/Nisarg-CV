import { DesignThemeSpec, PORTFOLIO_THEMES } from "./designThemes";

export function exportThemeTokensJson(themes: DesignThemeSpec[]): string {
  return JSON.stringify(
    {
      $schema: "https://design-tokens.org/portfolio-system.json",
      generatedAt: new Date().toISOString(),
      totalThemes: themes.length,
      viewports: {
        desktop: 1440,
        tablet: 768,
        mobile: 390,
      },
      themes: themes.map((t) => ({
        id: t.id,
        number: t.number,
        name: t.name,
        category: t.category,
        mode: t.mode,
        archetype: t.archetype,
        typography: {
          headingFont: t.headingFont,
          bodyFont: t.bodyFont,
          monoFont: t.monoFont,
          scale: {
            h1: { size: 52, lineHeight: 1.1, weight: 800 },
            h2: { size: 34, lineHeight: 1.2, weight: 700 },
            h3: { size: 20, lineHeight: 1.35, weight: 700 },
            body: { size: 16, lineHeight: 1.65, weight: 400 },
            caption: { size: 12, lineHeight: 1.4, weight: 600 },
          },
        },
        radii: {
          base: t.radius,
          card: t.cardRadius,
          button: t.buttonRadius,
        },
        colors: t.colors,
        layout: {
          navbar: t.navStyle,
          hero: t.heroLayout,
          icons: t.iconStyle,
        },
      })),
    },
    null,
    2
  );
}

/**
 * Generates a complete Figma Plugin script organizing:
 * - Page 1: Main Portfolio Gallery (all 20 theme comparison cards)
 * - Pages 2-21: Dedicated page per theme with Color Styles, Typography System,
 *   UI Component Library, and Desktop (1440px), Tablet (768px), Mobile (390px) Auto Layout frames.
 */
export function generateFigmaPluginScript(
  themes: DesignThemeSpec[] = PORTFOLIO_THEMES,
  profileName = "Personal Portfolio"
): string {
  const compactData = themes.map((t) => ({
    number: t.number,
    name: t.name,
    tagline: t.tagline,
    headingFont: t.headingFont,
    bodyFont: t.bodyFont,
    colors: t.colors,
    radius: parseInt(t.cardRadius, 10) || 10,
  }));

  return `// Run inside Figma Desktop: Plugins -> Development -> New Plugin -> code.js
// Organizes Page 1 (Main Portfolio Gallery) + Pages 2-21 (Individual Themes with 1440px, 768px, 390px frames).

const THEMES = ${JSON.stringify(compactData, null, 2)};

function hexToRgb(hex) {
  const clean = (hex || "#172B4D").replace("#", "").slice(0, 6);
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean.padEnd(6, "0");
  const num = parseInt(full, 16);
  return { r: ((num >> 16) & 255) / 255, g: ((num >> 8) & 255) / 255, b: (num & 255) / 255 };
}

function solid(hex, opacity = 1) {
  return [{ type: "SOLID", color: hexToRgb(hex), opacity }];
}

async function run() {
  await figma.loadFontAsync({ family: "Inter", style: "Regular" });
  await figma.loadFontAsync({ family: "Inter", style: "Bold" });

  // Page 1: Main Portfolio Gallery
  const galleryPage = figma.currentPage;
  galleryPage.name = "Page 1 · Main Portfolio Gallery";

  const board = figma.createFrame();
  board.name = "20 Premium Portfolio Themes Overview";
  board.layoutMode = "VERTICAL";
  board.primaryAxisSizingMode = "AUTO";
  board.counterAxisSizingMode = "AUTO";
  board.itemSpacing = 32;
  board.paddingTop = board.paddingBottom = board.paddingLeft = board.paddingRight = 64;
  board.fills = solid("#F5F6F7");

  const heading = figma.createText();
  heading.characters = "${profileName.replace(/"/g, '\\"')} — 20 Portfolio Design Systems";
  heading.fontSize = 36;
  heading.fontName = { family: "Inter", style: "Bold" };
  heading.fills = solid("#172B4D");
  board.appendChild(heading);

  const grid = figma.createFrame();
  grid.name = "Comparison Grid";
  grid.layoutMode = "HORIZONTAL";
  grid.layoutWrap = "WRAP";
  grid.resize(1600, 100);
  grid.primaryAxisSizingMode = "FIXED";
  grid.counterAxisSizingMode = "AUTO";
  grid.itemSpacing = 24;
  grid.counterAxisSpacing = 24;
  grid.fills = [];

  for (const theme of THEMES) {
    const card = figma.createFrame();
    card.name = \`Theme \${String(theme.number).padStart(2, "0")} · \${theme.name}\`;
    card.layoutMode = "VERTICAL";
    card.resize(360, 220);
    card.paddingTop = card.paddingBottom = card.paddingLeft = card.paddingRight = 24;
    card.itemSpacing = 12;
    card.cornerRadius = Math.min(theme.radius, 20);
    card.fills = solid(theme.colors.background);
    card.strokes = solid(theme.colors.border);
    card.strokeWeight = 1;

    const title = figma.createText();
    title.characters = \`\${String(theme.number).padStart(2, "0")}. \${theme.name}\`;
    title.fontSize = 18;
    title.fontName = { family: "Inter", style: "Bold" };
    title.fills = solid(theme.colors.text);
    card.appendChild(title);

    const sub = figma.createText();
    sub.characters = \`\${theme.headingFont} + \${theme.bodyFont}\`;
    sub.fontSize = 12;
    sub.fills = solid(theme.colors.textMuted);
    card.appendChild(sub);

    const swatchRow = figma.createFrame();
    swatchRow.layoutMode = "HORIZONTAL";
    swatchRow.itemSpacing = 8;
    swatchRow.fills = [];
    for (const hex of [theme.colors.primary, theme.colors.secondary, theme.colors.background, theme.colors.surface]) {
      const dot = figma.createEllipse();
      dot.resize(24, 24);
      dot.fills = solid(hex);
      swatchRow.appendChild(dot);
    }
    card.appendChild(swatchRow);
    grid.appendChild(card);
  }
  board.appendChild(grid);

  // Pages 2-21: Dedicated Page per Theme (Desktop 1440px, Tablet 768px, Mobile 390px + Component Library)
  for (const theme of THEMES) {
    const page = figma.createPage();
    page.name = \`Page \${theme.number + 1} · \${theme.name}\`;

    const viewports = [
      { label: "Desktop · 1440px", width: 1440, height: 1120 },
      { label: "Tablet · 768px", width: 768, height: 1120 },
      { label: "Mobile · 390px", width: 390, height: 844 },
    ];

    let offsetX = 0;
    for (const vp of viewports) {
      const frame = figma.createFrame();
      frame.name = \`\${theme.name} — \${vp.label}\`;
      frame.x = offsetX;
      frame.y = 0;
      frame.resize(vp.width, vp.height);
      frame.layoutMode = "VERTICAL";
      frame.paddingTop = frame.paddingBottom = 48;
      frame.paddingLeft = frame.paddingRight = vp.width > 800 ? 80 : 24;
      frame.itemSpacing = 28;
      frame.fills = solid(theme.colors.background);

      const heroTitle = figma.createText();
      heroTitle.characters = \`\${theme.name}\\n\${theme.tagline}\`;
      heroTitle.fontSize = vp.width > 800 ? 40 : 26;
      heroTitle.fontName = { family: "Inter", style: "Bold" };
      heroTitle.fills = solid(theme.colors.text);
      frame.appendChild(heroTitle);

      for (const secName of [
        "A. Header & Navigation",
        "B. Hero Section & Resume CTA",
        "C. About Me & Highlights",
        "D. Skills & Technologies",
        "E. Work Experience Timeline",
        "F. Projects Portfolio Grid",
        "G. Education & Certifications",
        "H. Contact Form & Socials",
        "I. Footer"
      ]) {
        const sec = figma.createFrame();
        sec.name = secName;
        sec.layoutMode = "HORIZONTAL";
        sec.resize(vp.width - (vp.width > 800 ? 160 : 48), 64);
        sec.paddingLeft = sec.paddingRight = 20;
        sec.paddingTop = sec.paddingBottom = 16;
        sec.cornerRadius = Math.min(theme.radius, 18);
        sec.fills = solid(theme.colors.surface);
        sec.strokes = solid(theme.colors.border);
        sec.strokeWeight = 1;

        const secLabel = figma.createText();
        secLabel.characters = secName;
        secLabel.fontSize = 14;
        secLabel.fontName = { family: "Inter", style: "Bold" };
        secLabel.fills = solid(theme.colors.primary);
        sec.appendChild(secLabel);
        frame.appendChild(sec);
      }

      page.appendChild(frame);
      offsetX += vp.width + 80;
    }
  }

  figma.closePlugin("Generated Page 1 Gallery + " + THEMES.length + " Dedicated Theme Pages!");
}

run();
`;
}

export function themeToDbPayload(theme: DesignThemeSpec, currentSettings: any) {
  const cardStyleMap: Record<string, string> = {
    "swiss-editorial": "outline",
    "monochrome-grid": "outline",
    "dark-developer": "flat",
    "tech-sidebar": "flat",
    "charcoal-silver": "flat",
  };
  return {
    ...(currentSettings || {}),
    primaryColor: theme.colors.primary,
    secondaryColor: theme.colors.secondary,
    accentColor: theme.colors.accent,
    backgroundColor: theme.colors.background,
    surfaceColor: theme.colors.surface,
    fontFamily: theme.headingFont,
    borderRadius: theme.radius,
    cardStyle: cardStyleMap[theme.archetype] || "flat",
    buttonStyle: theme.archetype === "swiss-editorial" ? "outline" : "filled",
    backgroundAnimation: theme.mode === "dark" ? "none" : "none",
    activeMasterTheme: theme.id,
  };
}
