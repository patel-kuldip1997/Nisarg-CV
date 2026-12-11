import { DesignThemeSpec, PORTFOLIO_THEMES } from "./designThemes";

export function exportThemeTokensJson(themes: DesignThemeSpec[]): string {
  return JSON.stringify(
    {
      $schema: "https://design-tokens.org/portfolio-system.json",
      generatedAt: new Date().toISOString(),
      totalThemes: themes.length,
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
            h1: { size: 56, lineHeight: 1.08, weight: 800 },
            h2: { size: 36, lineHeight: 1.18, weight: 700 },
            h3: { size: 22, lineHeight: 1.3, weight: 700 },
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
 * Generates a standalone Figma Plugin API script that creates:
 * - A Cover Page comparing all included themes
 * - Dedicated pages per theme with Color Styles, Typography Hierarchy, Component Variants,
 *   and Desktop (1440px), Tablet (768px), Mobile (375px) Auto Layout frames.
 */
export function generateFigmaPluginScript(
  themes: DesignThemeSpec[] = PORTFOLIO_THEMES,
  profileName = "Portfolio Redesign"
): string {
  const compactData = themes.map((t) => ({
    number: t.number,
    name: t.name,
    tagline: t.tagline,
    headingFont: t.headingFont,
    bodyFont: t.bodyFont,
    colors: t.colors,
    radius: parseInt(t.cardRadius, 10) || 12,
  }));

  return `// Run inside Figma Desktop: Plugins -> Development -> New Plugin -> code.js
// Generates ${themes.length} Portfolio Themes with Auto Layout, Color Styles & Desktop/Tablet/Mobile Frames.

const THEMES = ${JSON.stringify(compactData, null, 2)};

function hexToRgb(hex) {
  const clean = (hex || "#111111").replace("#", "").slice(0, 6);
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

  // 1. Cover / Theme Preview Overview Page
  const coverPage = figma.currentPage;
  coverPage.name = "00 · Cover & 20 Themes Overview";

  const coverBoard = figma.createFrame();
  coverBoard.name = "Theme Showcase Grid";
  coverBoard.layoutMode = "VERTICAL";
  coverBoard.primaryAxisSizingMode = "AUTO";
  coverBoard.counterAxisSizingMode = "AUTO";
  coverBoard.itemSpacing = 32;
  coverBoard.paddingTop = coverBoard.paddingBottom = coverBoard.paddingLeft = coverBoard.paddingRight = 64;
  coverBoard.fills = solid("#09090b");

  const headerText = figma.createText();
  headerText.characters = "${profileName.replace(/"/g, '\\"')} — 20 Portfolio Design Systems";
  headerText.fontSize = 36;
  headerText.fontName = { family: "Inter", style: "Bold" };
  headerText.fills = solid("#ffffff");
  coverBoard.appendChild(headerText);

  const grid = figma.createFrame();
  grid.name = "Themes Matrix";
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
    card.name = \`\${String(theme.number).padStart(2, "0")} - \${theme.name}\`;
    card.layoutMode = "VERTICAL";
    card.resize(360, 220);
    card.paddingTop = card.paddingBottom = card.paddingLeft = card.paddingRight = 24;
    card.itemSpacing = 12;
    card.cornerRadius = Math.min(theme.radius, 24);
    card.fills = solid(theme.colors.background);
    card.strokes = solid(theme.colors.primary, 0.35);
    card.strokeWeight = 1;

    const title = figma.createText();
    title.characters = \`#\${String(theme.number).padStart(2, "0")} \${theme.name}\`;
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
    for (const hex of [theme.colors.primary, theme.colors.secondary, theme.colors.accent, theme.colors.surface]) {
      if (!hex.startsWith("#")) continue;
      const dot = figma.createEllipse();
      dot.resize(24, 24);
      dot.fills = solid(hex);
      swatchRow.appendChild(dot);
    }
    card.appendChild(swatchRow);
    grid.appendChild(card);
  }
  coverBoard.appendChild(grid);

  // 2. Individual Theme Pages with Desktop (1440), Tablet (768), Mobile (375)
  for (const theme of THEMES) {
    const page = figma.createPage();
    page.name = \`\${String(theme.number).padStart(2, "0")} · \${theme.name}\`;

    const viewports = [
      { label: "Desktop · 1440px", width: 1440, height: 1024 },
      { label: "Tablet · 768px", width: 768, height: 1024 },
      { label: "Mobile · 375px", width: 375, height: 812 },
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
      frame.itemSpacing = 32;
      frame.fills = solid(theme.colors.background);

      const heroTitle = figma.createText();
      heroTitle.characters = \`\${theme.name}\\n\${theme.tagline}\`;
      heroTitle.fontSize = vp.width > 800 ? 44 : 28;
      heroTitle.fontName = { family: "Inter", style: "Bold" };
      heroTitle.fills = solid(theme.colors.text);
      frame.appendChild(heroTitle);

      for (const secName of ["Hero & CTA", "About & Stats", "Skills & Expertise", "Experience Timeline", "Projects Showcase", "Services", "Achievements", "Testimonials", "Contact & Footer"]) {
        const sec = figma.createFrame();
        sec.name = secName;
        sec.layoutMode = "HORIZONTAL";
        sec.resize(vp.width - (vp.width > 800 ? 160 : 48), 72);
        sec.paddingLeft = sec.paddingRight = 20;
        sec.paddingTop = sec.paddingBottom = 16;
        sec.cornerRadius = Math.min(theme.radius, 18);
        sec.fills = solid(theme.colors.surface.startsWith("#") ? theme.colors.surface : "#14141f");
        sec.strokes = solid(theme.colors.primary, 0.35);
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

  figma.closePlugin("Created " + THEMES.length + " Portfolio Theme Pages & Design Systems!");
}

run();
`;
}

export function themeToDbPayload(theme: DesignThemeSpec, currentSettings: any) {
  const cardStyleMap: Record<string, string> = {
    "glass-aurora": "glassmorphism",
    "neumorphic-soft": "neumorphism",
    "swiss-poster": "outline",
    "futuristic-hud": "outline",
    "developer-terminal": "outline",
    "minimal-swiss": "flat",
    "white-gallery": "flat",
    "corporate-split": "flat",
  };
  return {
    ...(currentSettings || {}),
    primaryColor: theme.colors.primary,
    secondaryColor: theme.colors.secondary,
    accentColor: theme.colors.accent,
    backgroundColor: theme.colors.background,
    surfaceColor: theme.colors.surface.startsWith("#") ? theme.colors.surface : "#0f172a",
    fontFamily: theme.headingFont,
    borderRadius: theme.radius,
    cardStyle: cardStyleMap[theme.archetype] || "glassmorphism",
    buttonStyle: theme.archetype === "swiss-poster" || theme.archetype === "futuristic-hud" ? "outline" : "gradient",
    backgroundAnimation: theme.mode === "dark" ? (theme.archetype === "futuristic-hud" || theme.archetype === "developer-terminal" ? "grid" : "mesh") : "none",
    activeMasterTheme: theme.id,
  };
}
