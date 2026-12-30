const BASE_FONT = "'Geist', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
const MONO_FONT = "'Geist Mono', ui-monospace, SFMono-Regular, Menlo, monospace";

function buildHairlineCSS({ ink, border, card, accent, accentTint, muted }) {
  return `
    svg {
      font-family: ${BASE_FONT};
    }
    .node rect,
    .node circle,
    .node ellipse,
    .node polygon,
    .node path {
      stroke-width: 1px !important;
      filter: none !important;
      box-shadow: none !important;
    }
    .cluster rect {
      stroke-width: 1px !important;
      rx: 8px !important;
      ry: 8px !important;
      filter: none !important;
    }
    .edgePath .path,
    .flowchart-link {
      stroke-width: 1.25px !important;
      filter: none !important;
    }
    .edgeLabel rect {
      opacity: 1 !important;
      rx: 4px !important;
      ry: 4px !important;
    }
    .edgeLabel text,
    .edgeLabel tspan {
      font-family: ${MONO_FONT} !important;
      font-size: 12px !important;
      fill: ${muted} !important;
    }
    .actor {
      stroke-width: 1px !important;
      rx: 6px !important;
      ry: 6px !important;
      filter: none !important;
    }
    .actor-line {
      stroke-width: 1px !important;
      stroke-dasharray: 4 3;
    }
    .messageLine0,
    .messageLine1 {
      stroke-width: 1.25px !important;
    }
    .note {
      stroke-width: 1px !important;
      fill: ${accentTint} !important;
      stroke: ${accent} !important;
    }
    .noteText,
    .noteText tspan {
      fill: ${ink} !important;
    }
    .er.entityBox {
      stroke-width: 1px !important;
      fill: ${card} !important;
      stroke: ${border} !important;
    }
    .er.attributeBoxOdd,
    .er.attributeBoxEven {
      stroke-width: 1px !important;
      stroke: ${border} !important;
    }
  `;
}

export const THEMES = {
  editorial: {
    id: 'editorial',
    label: 'Editorial',
    isDark: false,
    paper: '#f5f5f5',
    card: '#ffffff',
    ink: '#2d3142',
    muted: '#64687a',
    border: '#d8dae0',
    accent: '#bf4520',
    accentTint: '#fdf2ef',
    mermaidTheme: 'base',
    themeVariables: {
      background: '#f5f5f5',
      primaryColor: '#ffffff',
      primaryTextColor: '#2d3142',
      primaryBorderColor: '#2d3142',
      secondaryColor: '#fdf2ef',
      secondaryTextColor: '#2d3142',
      secondaryBorderColor: '#bf4520',
      tertiaryColor: '#f5f5f5',
      tertiaryTextColor: '#2d3142',
      tertiaryBorderColor: '#d8dae0',
      lineColor: '#2d3142',
      textColor: '#2d3142',
      mainBkg: '#ffffff',
      nodeBorder: '#2d3142',
      clusterBkg: '#fafafa',
      clusterBorder: '#d8dae0',
      titleColor: '#2d3142',
      edgeLabelBackground: '#f5f5f5',
      actorBkg: '#ffffff',
      actorBorder: '#2d3142',
      actorTextColor: '#2d3142',
      actorLineColor: '#9aa0b0',
      signalColor: '#2d3142',
      signalTextColor: '#2d3142',
      noteBkgColor: '#fdf2ef',
      noteBorderColor: '#bf4520',
      noteTextColor: '#2d3142',
      quadrant1Fill: '#fdf2ef',
      quadrant2Fill: '#ffffff',
      quadrant3Fill: '#f5f5f5',
      quadrant4Fill: '#fafafa',
      quadrantPointFill: '#bf4520',
      quadrantPointTextFill: '#2d3142',
      git0: '#bf4520',
      git1: '#2d3142',
      git2: '#64687a',
      git3: '#8f3a22',
      fontFamily: BASE_FONT,
      fontSize: '14px',
    },
    themeCSS: buildHairlineCSS({
      ink: '#2d3142',
      border: '#d8dae0',
      card: '#ffffff',
      accent: '#bf4520',
      accentTint: '#fdf2ef',
      muted: '#64687a',
    }),
  },

  blueprint: {
    id: 'blueprint',
    label: 'Blueprint',
    isDark: false,
    paper: '#f0f4f8',
    card: '#ffffff',
    ink: '#1b365d',
    muted: '#4a6b8a',
    border: '#c5d5e6',
    accent: '#1d5fa7',
    accentTint: '#e8f1fa',
    mermaidTheme: 'base',
    themeVariables: {
      background: '#f0f4f8',
      primaryColor: '#ffffff',
      primaryTextColor: '#1b365d',
      primaryBorderColor: '#1b365d',
      secondaryColor: '#e8f1fa',
      secondaryTextColor: '#1b365d',
      secondaryBorderColor: '#1d5fa7',
      tertiaryColor: '#f0f4f8',
      tertiaryTextColor: '#1b365d',
      tertiaryBorderColor: '#c5d5e6',
      lineColor: '#1d5fa7',
      textColor: '#1b365d',
      mainBkg: '#ffffff',
      nodeBorder: '#1b365d',
      clusterBkg: '#f7fafd',
      clusterBorder: '#c5d5e6',
      titleColor: '#1b365d',
      edgeLabelBackground: '#f0f4f8',
      actorBkg: '#ffffff',
      actorBorder: '#1b365d',
      actorTextColor: '#1b365d',
      actorLineColor: '#90acc9',
      signalColor: '#1d5fa7',
      signalTextColor: '#1b365d',
      noteBkgColor: '#e8f1fa',
      noteBorderColor: '#1d5fa7',
      noteTextColor: '#1b365d',
      quadrant1Fill: '#e8f1fa',
      quadrant2Fill: '#ffffff',
      quadrant3Fill: '#f0f4f8',
      quadrant4Fill: '#f7fafd',
      quadrantPointFill: '#1d5fa7',
      quadrantPointTextFill: '#1b365d',
      git0: '#1d5fa7',
      git1: '#1b365d',
      git2: '#4a6b8a',
      git3: '#3b82c4',
      fontFamily: BASE_FONT,
      fontSize: '14px',
    },
    themeCSS: buildHairlineCSS({
      ink: '#1b365d',
      border: '#c5d5e6',
      card: '#ffffff',
      accent: '#1d5fa7',
      accentTint: '#e8f1fa',
      muted: '#4a6b8a',
    }),
  },

  graphite: {
    id: 'graphite',
    label: 'Graphite (Dark)',
    isDark: true,
    paper: '#18191e',
    card: '#22242c',
    ink: '#eceef2',
    muted: '#9ca2b3',
    border: '#353845',
    accent: '#e06c47',
    accentTint: '#33241f',
    mermaidTheme: 'base',
    themeVariables: {
      darkMode: true,
      background: '#18191e',
      primaryColor: '#22242c',
      primaryTextColor: '#eceef2',
      primaryBorderColor: '#6f7588',
      secondaryColor: '#33241f',
      secondaryTextColor: '#eceef2',
      secondaryBorderColor: '#e06c47',
      tertiaryColor: '#1e2028',
      tertiaryTextColor: '#eceef2',
      tertiaryBorderColor: '#353845',
      lineColor: '#9ca2b3',
      textColor: '#eceef2',
      mainBkg: '#22242c',
      nodeBorder: '#6f7588',
      clusterBkg: '#1d1f26',
      clusterBorder: '#353845',
      titleColor: '#eceef2',
      edgeLabelBackground: '#18191e',
      actorBkg: '#22242c',
      actorBorder: '#6f7588',
      actorTextColor: '#eceef2',
      actorLineColor: '#4c5163',
      signalColor: '#9ca2b3',
      signalTextColor: '#eceef2',
      noteBkgColor: '#33241f',
      noteBorderColor: '#e06c47',
      noteTextColor: '#eceef2',
      quadrant1Fill: '#33241f',
      quadrant2Fill: '#22242c',
      quadrant3Fill: '#18191e',
      quadrant4Fill: '#1e2028',
      quadrantPointFill: '#e06c47',
      quadrantPointTextFill: '#eceef2',
      git0: '#e06c47',
      git1: '#eceef2',
      git2: '#9ca2b3',
      git3: '#c85a37',
      fontFamily: BASE_FONT,
      fontSize: '14px',
    },
    themeCSS: buildHairlineCSS({
      ink: '#eceef2',
      border: '#353845',
      card: '#22242c',
      accent: '#e06c47',
      accentTint: '#33241f',
      muted: '#9ca2b3',
    }),
  },

  monoprint: {
    id: 'monoprint',
    label: 'Mono Print',
    isDark: false,
    paper: '#ffffff',
    card: '#ffffff',
    ink: '#111111',
    muted: '#555555',
    border: '#cccccc',
    accent: '#111111',
    accentTint: '#f2f2f2',
    mermaidTheme: 'base',
    themeVariables: {
      background: '#ffffff',
      primaryColor: '#ffffff',
      primaryTextColor: '#111111',
      primaryBorderColor: '#111111',
      secondaryColor: '#f2f2f2',
      secondaryTextColor: '#111111',
      secondaryBorderColor: '#111111',
      tertiaryColor: '#fafafa',
      tertiaryTextColor: '#111111',
      tertiaryBorderColor: '#cccccc',
      lineColor: '#111111',
      textColor: '#111111',
      mainBkg: '#ffffff',
      nodeBorder: '#111111',
      clusterBkg: '#fafafa',
      clusterBorder: '#cccccc',
      titleColor: '#111111',
      edgeLabelBackground: '#ffffff',
      actorBkg: '#ffffff',
      actorBorder: '#111111',
      actorTextColor: '#111111',
      actorLineColor: '#888888',
      signalColor: '#111111',
      signalTextColor: '#111111',
      noteBkgColor: '#f2f2f2',
      noteBorderColor: '#111111',
      noteTextColor: '#111111',
      quadrant1Fill: '#f2f2f2',
      quadrant2Fill: '#ffffff',
      quadrant3Fill: '#fafafa',
      quadrant4Fill: '#ffffff',
      quadrantPointFill: '#111111',
      quadrantPointTextFill: '#111111',
      git0: '#111111',
      git1: '#555555',
      git2: '#888888',
      git3: '#333333',
      fontFamily: BASE_FONT,
      fontSize: '14px',
    },
    themeCSS: buildHairlineCSS({
      ink: '#111111',
      border: '#cccccc',
      card: '#ffffff',
      accent: '#111111',
      accentTint: '#f2f2f2',
      muted: '#555555',
    }),
  },

  classic: {
    id: 'classic',
    label: 'Classic Mermaid',
    isDark: false,
    paper: '#ffffff',
    card: '#ffffff',
    ink: '#2d3142',
    muted: '#64687a',
    border: '#d8dae0',
    accent: '#bf4520',
    accentTint: '#fdf2ef',
    mermaidTheme: 'default',
    themeVariables: {
      fontFamily: BASE_FONT,
      fontSize: '14px',
    },
    themeCSS: '',
  },
};

export const THEME_LIST = Object.values(THEMES);
