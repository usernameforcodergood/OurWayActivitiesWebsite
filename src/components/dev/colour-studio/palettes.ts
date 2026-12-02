/**
 * Colour Studio palettes — TEMPORARY preview tool (see ColourStudio.tsx).
 *
 * Each palette overrides the source colours from src/styles/theme.css
 * (`--color-<key>`). Every role token and the light mode in
 * src/styles/palettes.css point at those source colours, so the whole site
 * follows in both modes. Semantic roles per token:
 *
 *   logo-turquoise   primary brand colour — links, active/selected states, hover accents (dark mode)
 *   cta / on-cta     button background / button text (same in both modes)
 *   logo-mint        secondary brand colour — icons, numbers, details (dark mode)
 *   deep-teal        brand panel — light-mode story sections + footer, headings on light
 *   turquoise-soft,  primary / secondary lifted for text on the brand panel
 *   lichen
 *   charcoal         main background (dark) — also navigation, image overlays, gradients
 *   graphite         secondary background + card background (dark)
 *   off-white        main text (dark); borders are this at low opacity
 *   slate-mist       secondary text (dark)
 *   light-page       main background (light)
 *   light-card       secondary/card background (light)
 *   light-text       main text (light) — deep teal in the logo-based palettes
 *   light-muted      secondary text (light)
 *   turquoise-deep,  primary / secondary darkened for text on light
 *   mint-deep
 *   white, bark      lightest form surface / muted text on it
 *   near-black       darkest shade
 *
 * `swatches` are each palette's five identity colours. The logo-based
 * palettes are built from the logo (#21B0C5, #3CBC9F, #133F43, #6EC5B6,
 * #0F0F0F, #FFFFFF) plus neutrals chosen per theme; the "Earlier exploration"
 * swatches are the exact brief values. Tokens use swatches directly, with a
 * tint/shade only where a role needed WCAG contrast (text >= 4.5:1).
 * To add a palette, append an entry with the same token keys.
 */
export type StudioPalette = {
  id: string;
  name: string;
  group: string;
  description: string;
  swatches: string[];
  tokens: Record<string, string>;
  /** The palette currently in theme.css (the site default). */
  current?: boolean;
};

export const STUDIO_STORAGE_KEY = "ow-colour-studio";

export const studioPalettes: StudioPalette[] =[
  {
    "id": "ourway-original",
    "name": "OurWay Original",
    "group": "Logo-based",
    "description": "The logo itself: deep teal ground, turquoise lead, mint support.",
    "swatches": [
      "#133F43",
      "#21B0C5",
      "#3CBC9F",
      "#6EC5B6",
      "#FFFFFF"
    ],
    "tokens": {
      "logo-turquoise": "#25b2c6",
      "logo-mint": "#3CBC9F",
      "deep-teal": "#133F43",
      "turquoise-soft": "#25b2c6",
      "lichen": "#3CBC9F",
      "charcoal": "#11292c",
      "graphite": "#263c3f",
      "slate-mist": "#6EC5B6",
      "near-black": "#091718",
      "off-white": "#FFFFFF",
      "white": "#ffffff",
      "light-page": "#FFFFFF",
      "light-card": "#ebf7f5",
      "light-text": "#133F43",
      "light-muted": "#4f5f60",
      "turquoise-deep": "#177b8a",
      "mint-deep": "#287c69",
      "bark": "#4d5f61",
      "cta": "#21B0C5",
      "on-cta": "#091718"
    }
  },
  {
    "id": "deep-ocean",
    "name": "Deep Ocean",
    "group": "Logo-based",
    "description": "Dark petrol-navy depths with a clear turquoise signal. Calm, cinematic.",
    "swatches": [
      "#071E24",
      "#0D3B47",
      "#21B0C5",
      "#8FD3DD",
      "#EEF6F7"
    ],
    "tokens": {
      "logo-turquoise": "#21B0C5",
      "logo-mint": "#8FD3DD",
      "deep-teal": "#0D3B47",
      "turquoise-soft": "#21B0C5",
      "lichen": "#8FD3DD",
      "charcoal": "#071E24",
      "graphite": "#1c3137",
      "slate-mist": "#8FD3DD",
      "near-black": "#041114",
      "off-white": "#EEF6F7",
      "white": "#f8fbfc",
      "light-page": "#EEF6F7",
      "light-card": "#d6edf1",
      "light-text": "#0D3B47",
      "light-muted": "#47595d",
      "turquoise-deep": "#15717e",
      "mint-deep": "#4a6e73",
      "bark": "#415459",
      "cta": "#21B0C5",
      "on-cta": "#041114"
    }
  },
  {
    "id": "forest-current",
    "name": "Forest Current",
    "group": "Logo-based",
    "description": "Pine-forest greens led by the logo's mint teal. Mountain rivers.",
    "swatches": [
      "#0E2620",
      "#1F4A3F",
      "#3CBC9F",
      "#A8D8C4",
      "#F2F5EF"
    ],
    "tokens": {
      "logo-turquoise": "#3CBC9F",
      "logo-mint": "#A8D8C4",
      "deep-teal": "#1F4A3F",
      "turquoise-soft": "#4cc1a7",
      "lichen": "#A8D8C4",
      "charcoal": "#0E2620",
      "graphite": "#233933",
      "slate-mist": "#A8D8C4",
      "near-black": "#081512",
      "off-white": "#F2F5EF",
      "white": "#fafbf9",
      "light-page": "#F2F5EF",
      "light-card": "#dcece2",
      "light-text": "#133F43",
      "light-muted": "#485853",
      "turquoise-deep": "#257563",
      "mint-deep": "#546c62",
      "bark": "#475a54",
      "cta": "#3CBC9F",
      "on-cta": "#081512"
    }
  },
  {
    "id": "coastal-stone",
    "name": "Coastal Stone",
    "group": "Logo-based",
    "description": "Limestone and warm white with soft light-mint accents. Aegean villages.",
    "swatches": [
      "#1E2B2D",
      "#133F43",
      "#6EC5B6",
      "#D9D2C3",
      "#F6F3EC"
    ],
    "tokens": {
      "logo-turquoise": "#6EC5B6",
      "logo-mint": "#D9D2C3",
      "deep-teal": "#133F43",
      "turquoise-soft": "#6EC5B6",
      "lichen": "#D9D2C3",
      "charcoal": "#1E2B2D",
      "graphite": "#313d3e",
      "slate-mist": "#D9D2C3",
      "near-black": "#111819",
      "off-white": "#F6F3EC",
      "white": "#fbfaf7",
      "light-page": "#F6F3EC",
      "light-card": "#e8e3d8",
      "light-text": "#133F43",
      "light-muted": "#4e5454",
      "turquoise-deep": "#3e6e66",
      "mint-deep": "#68655e",
      "bark": "#545d5d",
      "cta": "#6EC5B6",
      "on-cta": "#111819"
    }
  },
  {
    "id": "alpine-teal",
    "name": "Alpine Teal",
    "group": "Logo-based",
    "description": "Granite greys and glacier light with crisp turquoise. Technical, high-altitude.",
    "swatches": [
      "#18262B",
      "#2E4550",
      "#21B0C5",
      "#C9D6D8",
      "#F7F9F9"
    ],
    "tokens": {
      "logo-turquoise": "#21B0C5",
      "logo-mint": "#C9D6D8",
      "deep-teal": "#2E4550",
      "turquoise-soft": "#45bdce",
      "lichen": "#C9D6D8",
      "charcoal": "#18262B",
      "graphite": "#2c393e",
      "slate-mist": "#C9D6D8",
      "near-black": "#0d1518",
      "off-white": "#F7F9F9",
      "white": "#fcfdfd",
      "light-page": "#F7F9F9",
      "light-card": "#e2e9ea",
      "light-text": "#133F43",
      "light-muted": "#4e575a",
      "turquoise-deep": "#15717e",
      "mint-deep": "#606768",
      "bark": "#505b5f",
      "cta": "#21B0C5",
      "on-cta": "#0d1518"
    }
  },
  {
    "id": "tropical-expedition",
    "name": "Tropical Expedition",
    "group": "Logo-based",
    "description": "Turquoise and mint with a warm mango spark. Energetic, summery.",
    "swatches": [
      "#0B2B2E",
      "#21B0C5",
      "#3CBC9F",
      "#F2B36B",
      "#FFF9EF"
    ],
    "tokens": {
      "logo-turquoise": "#25b2c6",
      "logo-mint": "#F2B36B",
      "deep-teal": "#133F43",
      "turquoise-soft": "#25b2c6",
      "lichen": "#F2B36B",
      "charcoal": "#0B2B2E",
      "graphite": "#213e3f",
      "slate-mist": "#c5e7d7",
      "near-black": "#061819",
      "off-white": "#FFF9EF",
      "white": "#fffdf9",
      "light-page": "#FFF9EF",
      "light-card": "#fdeeda",
      "light-text": "#133F43",
      "light-muted": "#4a5c5c",
      "turquoise-deep": "#167886",
      "mint-deep": "#88643c",
      "bark": "#485f5e",
      "cta": "#21B0C5",
      "on-cta": "#061819"
    },
    "current": true
  },
  {
    "id": "petrol-sand",
    "name": "Petrol & Sand",
    "group": "Logo-based",
    "description": "Deep petrol with sand-coloured buttons and turquoise details. Refined, warm.",
    "swatches": [
      "#0F2F35",
      "#1C4B52",
      "#21B0C5",
      "#D8C3A0",
      "#F5EFE4"
    ],
    "tokens": {
      "logo-turquoise": "#D8C3A0",
      "logo-mint": "#52c1d2",
      "deep-teal": "#1C4B52",
      "turquoise-soft": "#D8C3A0",
      "lichen": "#52c1d2",
      "charcoal": "#0F2F35",
      "graphite": "#244045",
      "slate-mist": "#e7d9c2",
      "near-black": "#081a1d",
      "off-white": "#F5EFE4",
      "white": "#fbf9f4",
      "light-page": "#F5EFE4",
      "light-card": "#e9ddc9",
      "light-text": "#123b3f",
      "light-muted": "#425253",
      "turquoise-deep": "#6c6150",
      "mint-deep": "#146a76",
      "bark": "#485d5f",
      "cta": "#D8C3A0",
      "on-cta": "#081a1d"
    }
  },
  {
    "id": "minimal-teal",
    "name": "Minimal Teal",
    "group": "Logo-based",
    "description": "Near-black and white with a single mint-teal accent. Quiet, gallery-like.",
    "swatches": [
      "#0F0F0F",
      "#1C1F1F",
      "#3CBC9F",
      "#DADFDD",
      "#FFFFFF"
    ],
    "tokens": {
      "logo-turquoise": "#3CBC9F",
      "logo-mint": "#DADFDD",
      "deep-teal": "#1C1F1F",
      "turquoise-soft": "#3CBC9F",
      "lichen": "#DADFDD",
      "charcoal": "#0F0F0F",
      "graphite": "#252525",
      "slate-mist": "#DADFDD",
      "near-black": "#080808",
      "off-white": "#FFFFFF",
      "white": "#ffffff",
      "light-page": "#FFFFFF",
      "light-card": "#eef1f0",
      "light-text": "#0F0F0F",
      "light-muted": "#575757",
      "turquoise-deep": "#267866",
      "mint-deep": "#696b6a",
      "bark": "#4b4b4b",
      "cta": "#3CBC9F",
      "on-cta": "#080808"
    }
  },
  {
    "id": "blue-lagoon",
    "name": "Blue Lagoon",
    "group": "Logo-based",
    "description": "Saturated lagoon blue-teal with shallows and light mint. Bright, aquatic.",
    "swatches": [
      "#06394A",
      "#21B0C5",
      "#6EC5B6",
      "#BFE9EE",
      "#F3FBFC"
    ],
    "tokens": {
      "logo-turquoise": "#6EC5B6",
      "logo-mint": "#BFE9EE",
      "deep-teal": "#0A4F63",
      "turquoise-soft": "#71c6b7",
      "lichen": "#BFE9EE",
      "charcoal": "#06394A",
      "graphite": "#1e4c5c",
      "slate-mist": "#BFE9EE",
      "near-black": "#031f29",
      "off-white": "#F3FBFC",
      "white": "#fafdfe",
      "light-page": "#F3FBFC",
      "light-card": "#d6f1f4",
      "light-text": "#133F43",
      "light-muted": "#3e5c66",
      "turquoise-deep": "#40726a",
      "mint-deep": "#586b6d",
      "bark": "#3d6470",
      "cta": "#6EC5B6",
      "on-cta": "#031f29"
    }
  },
  {
    "id": "earth-tide",
    "name": "Earth & Tide",
    "group": "Logo-based",
    "description": "Warm earth and clay meet the logo's mint teal. Grounded, Mediterranean.",
    "swatches": [
      "#2A2420",
      "#5B4636",
      "#3CBC9F",
      "#C98A5E",
      "#F4EEE6"
    ],
    "tokens": {
      "logo-turquoise": "#3CBC9F",
      "logo-mint": "#d8ab8b",
      "deep-teal": "#564233",
      "turquoise-soft": "#5bc7ae",
      "lichen": "#d8ab8b",
      "charcoal": "#2A2420",
      "graphite": "#3c3632",
      "slate-mist": "#e7d0bd",
      "near-black": "#171412",
      "off-white": "#F4EEE6",
      "white": "#fbf8f5",
      "light-page": "#F4EEE6",
      "light-card": "#ecdcce",
      "light-text": "#123b3f",
      "light-muted": "#524e49",
      "turquoise-deep": "#236d5c",
      "mint-deep": "#81583c",
      "bark": "#5d5752",
      "cta": "#3CBC9F",
      "on-cta": "#171412"
    }
  },
  {
    "id": "aegean-sunset",
    "name": "Aegean Sunset",
    "group": "More directions",
    "description": "Night sea with turquoise and a coral sunset glow. Warm, romantic, island evenings.",
    "swatches": [
      "#102A36",
      "#21B0C5",
      "#E9806E",
      "#F3C9A8",
      "#FFF8F1"
    ],
    "tokens": {
      "logo-turquoise": "#21B0C5",
      "logo-mint": "#E9806E",
      "deep-teal": "#0d222c",
      "turquoise-soft": "#21B0C5",
      "lichen": "#E9806E",
      "charcoal": "#102A36",
      "graphite": "#213843",
      "slate-mist": "#F3C9A8",
      "near-black": "#09171e",
      "off-white": "#FFF8F1",
      "white": "#fffcf9",
      "light-page": "#FFF8F1",
      "light-card": "#fbe8d7",
      "light-text": "#133F43",
      "light-muted": "#4c595f",
      "turquoise-deep": "#167482",
      "mint-deep": "#9a5449",
      "bark": "#4c5e65",
      "cta": "#21B0C5",
      "on-cta": "#09171e"
    }
  },
  {
    "id": "olive-grove",
    "name": "Olive Grove",
    "group": "More directions",
    "description": "Dark olive wood and straw with a fresh mint-teal accent. Rural, slow, authentic.",
    "swatches": [
      "#232B1E",
      "#5E6B3A",
      "#3CBC9F",
      "#D9CFA8",
      "#F7F4E8"
    ],
    "tokens": {
      "logo-turquoise": "#3CBC9F",
      "logo-mint": "#D9CFA8",
      "deep-teal": "#424b29",
      "turquoise-soft": "#5bc7ae",
      "lichen": "#D9CFA8",
      "charcoal": "#232B1E",
      "graphite": "#32392c",
      "slate-mist": "#D9CFA8",
      "near-black": "#131811",
      "off-white": "#F7F4E8",
      "white": "#fcfbf6",
      "light-page": "#F7F4E8",
      "light-card": "#eae3cb",
      "light-text": "#232B1E",
      "light-muted": "#51544b",
      "turquoise-deep": "#24715f",
      "mint-deep": "#686351",
      "bark": "#585d51",
      "cta": "#3CBC9F",
      "on-cta": "#131811"
    }
  },
  {
    "id": "santorini",
    "name": "Santorini",
    "group": "More directions",
    "description": "Dome blue and whitewash with a turquoise sea. Iconic, crisp, unmistakably Greek.",
    "swatches": [
      "#0E2340",
      "#1F5FA8",
      "#21B0C5",
      "#E8EEF5",
      "#FFFFFF"
    ],
    "tokens": {
      "logo-turquoise": "#21B0C5",
      "logo-mint": "#a1c2e7",
      "deep-teal": "#194e8a",
      "turquoise-soft": "#71ccda",
      "lichen": "#a1c2e7",
      "charcoal": "#0E2340",
      "graphite": "#1f324d",
      "slate-mist": "#E8EEF5",
      "near-black": "#081323",
      "off-white": "#FFFFFF",
      "white": "#ffffff",
      "light-page": "#FFFFFF",
      "light-card": "#E8EEF5",
      "light-text": "#0E2340",
      "light-muted": "#4c596a",
      "turquoise-deep": "#167482",
      "mint-deep": "#566d88",
      "bark": "#4a5a70",
      "cta": "#21B0C5",
      "on-cta": "#081323"
    }
  },
  {
    "id": "meteora-stone",
    "name": "Meteora Stone",
    "group": "More directions",
    "description": "Sandstone rock greys with a single turquoise thread. Monumental, quiet, timeless.",
    "swatches": [
      "#26282A",
      "#6B6560",
      "#21B0C5",
      "#CFC6B8",
      "#F4F1EC"
    ],
    "tokens": {
      "logo-turquoise": "#21B0C5",
      "logo-mint": "#CFC6B8",
      "deep-teal": "#494541",
      "turquoise-soft": "#56c3d3",
      "lichen": "#CFC6B8",
      "charcoal": "#26282A",
      "graphite": "#343638",
      "slate-mist": "#CFC6B8",
      "near-black": "#151617",
      "off-white": "#F4F1EC",
      "white": "#fbf9f7",
      "light-page": "#F4F1EC",
      "light-card": "#e3ded5",
      "light-text": "#123b3f",
      "light-muted": "#505050",
      "turquoise-deep": "#146a76",
      "mint-deep": "#635f58",
      "bark": "#5a5a5b",
      "cta": "#21B0C5",
      "on-cta": "#151617"
    }
  },
  {
    "id": "pindus-pine",
    "name": "Pindus Pine",
    "group": "More directions",
    "description": "Deep mountain pine with light mint and soft moss. Fresh air, high forests.",
    "swatches": [
      "#0C1F1A",
      "#1E3D33",
      "#6EC5B6",
      "#B9C9A3",
      "#F1F4EC"
    ],
    "tokens": {
      "logo-turquoise": "#6EC5B6",
      "logo-mint": "#B9C9A3",
      "deep-teal": "#1E3D33",
      "turquoise-soft": "#6EC5B6",
      "lichen": "#B9C9A3",
      "charcoal": "#0C1F1A",
      "graphite": "#1c2e29",
      "slate-mist": "#B9C9A3",
      "near-black": "#07110e",
      "off-white": "#F1F4EC",
      "white": "#f9fbf7",
      "light-page": "#F1F4EC",
      "light-card": "#dbe3cf",
      "light-text": "#123c40",
      "light-muted": "#47544e",
      "turquoise-deep": "#3b6a62",
      "mint-deep": "#5c6451",
      "bark": "#45544f",
      "cta": "#6EC5B6",
      "on-cta": "#07110e"
    }
  },
  {
    "id": "ionian-glass",
    "name": "Ionian Glass",
    "group": "More directions",
    "description": "Clear shallow water: pale aqua and glassy turquoise. Light, airy, summery.",
    "swatches": [
      "#123238",
      "#2A8C99",
      "#8ED8E0",
      "#DDF1F2",
      "#FAFEFE"
    ],
    "tokens": {
      "logo-turquoise": "#8ED8E0",
      "logo-mint": "#95c6cc",
      "deep-teal": "#19545c",
      "turquoise-soft": "#8ED8E0",
      "lichen": "#95c6cc",
      "charcoal": "#123238",
      "graphite": "#224046",
      "slate-mist": "#DDF1F2",
      "near-black": "#0a1c1f",
      "off-white": "#FAFEFE",
      "white": "#fdffff",
      "light-page": "#FAFEFE",
      "light-card": "#DDF1F2",
      "light-text": "#133F43",
      "light-muted": "#485b5e",
      "turquoise-deep": "#4a7074",
      "mint-deep": "#237681",
      "bark": "#4c656a",
      "cta": "#8ED8E0",
      "on-cta": "#0a1c1f"
    }
  },
  {
    "id": "cretan-clay",
    "name": "Cretan Clay",
    "group": "More directions",
    "description": "Dark earth, fired clay and terracotta with mint teal. Warm, artisanal, southern.",
    "swatches": [
      "#2B1E19",
      "#8A4B32",
      "#3CBC9F",
      "#E2B48C",
      "#FBF3EA"
    ],
    "tokens": {
      "logo-turquoise": "#E2B48C",
      "logo-mint": "#67cbb4",
      "deep-teal": "#6e3c28",
      "turquoise-soft": "#E2B48C",
      "lichen": "#67cbb4",
      "charcoal": "#2B1E19",
      "graphite": "#3a2d28",
      "slate-mist": "#f2ddc9",
      "near-black": "#18110e",
      "off-white": "#FBF3EA",
      "white": "#fdfaf7",
      "light-page": "#FBF3EA",
      "light-card": "#f4e0ce",
      "light-text": "#2B1E19",
      "light-muted": "#5a514c",
      "turquoise-deep": "#7a614c",
      "mint-deep": "#24715f",
      "bark": "#5f534d",
      "cta": "#E2B48C",
      "on-cta": "#18110e"
    }
  },
  {
    "id": "night-hike",
    "name": "Night Hike",
    "group": "More directions",
    "description": "Almost-black forest night with mint and turquoise head-torch light. Bold, modern.",
    "swatches": [
      "#07100F",
      "#12201E",
      "#3CBC9F",
      "#21B0C5",
      "#E6F2EF"
    ],
    "tokens": {
      "logo-turquoise": "#3CBC9F",
      "logo-mint": "#21B0C5",
      "deep-teal": "#12201E",
      "turquoise-soft": "#3CBC9F",
      "lichen": "#21B0C5",
      "charcoal": "#07100F",
      "graphite": "#17201f",
      "slate-mist": "#bce5db",
      "near-black": "#040908",
      "off-white": "#E6F2EF",
      "white": "#fbfdfc",
      "light-page": "#F4F9F8",
      "light-card": "#E6F2EF",
      "light-text": "#07100F",
      "light-muted": "#4e5655",
      "turquoise-deep": "#267866",
      "mint-deep": "#167886",
      "bark": "#424a49",
      "cta": "#3CBC9F",
      "on-cta": "#040908"
    }
  },
  {
    "id": "previous-site",
    "name": "Previous site colours",
    "group": "Earlier exploration",
    "description": "The site as it was before Tropical Expedition: charcoal slate with bright logo turquoise.",
    "swatches": [
      "#1B2428",
      "#253036",
      "#2CC3D6",
      "#45CFA8",
      "#F7FAF9"
    ],
    "tokens": {
      "logo-turquoise": "#2cc3d6",
      "logo-mint": "#45cfa8",
      "deep-teal": "#104447",
      "turquoise-soft": "#7ad6e2",
      "lichen": "#86dcc6",
      "charcoal": "#1b2428",
      "graphite": "#253036",
      "slate-mist": "#b7c6c4",
      "near-black": "#0b1718",
      "off-white": "#f7faf9",
      "white": "#ffffff",
      "light-page": "#f4f8f6",
      "light-card": "#e8f1ee",
      "light-text": "#171717",
      "light-muted": "#4b5c5d",
      "turquoise-deep": "#08717d",
      "mint-deep": "#18705c",
      "bark": "#3e5456",
      "cta": "#2cc3d6",
      "on-cta": "#0b1718"
    }
  },
  {
    "id": "alpine-mediterranean",
    "name": "Alpine Mediterranean",
    "group": "Earlier exploration",
    "description": "Natural, warm, sophisticated, adventurous.",
    "swatches": [
      "#354536",
      "#899B76",
      "#E9E5D8",
      "#F5F3EA",
      "#BD7959"
    ],
    "tokens": {
      "logo-turquoise": "#dbb7a5",
      "logo-mint": "#b8c3ad",
      "deep-teal": "#2b392c",
      "turquoise-soft": "#c99177",
      "lichen": "#92a381",
      "charcoal": "#354536",
      "graphite": "#425143",
      "slate-mist": "#E9E5D8",
      "near-black": "#1d261e",
      "off-white": "#F5F3EA",
      "white": "#fbfaf7",
      "light-page": "#F5F3EA",
      "light-card": "#E9E5D8",
      "light-text": "#2f3d30",
      "light-muted": "#4e554c",
      "turquoise-deep": "#8c5a42",
      "mint-deep": "#5d6950",
      "bark": "#555f53",
      "cta": "#be7c5c",
      "on-cta": "#1d261e"
    }
  },
  {
    "id": "expedition-orange",
    "name": "Expedition Orange",
    "group": "Earlier exploration",
    "description": "Bold, adventurous, memorable, expedition-inspired.",
    "swatches": [
      "#292D2B",
      "#D77B42",
      "#A95736",
      "#E8DCC8",
      "#F7F3EA"
    ],
    "tokens": {
      "logo-turquoise": "#de9364",
      "logo-mint": "#d2a896",
      "deep-teal": "#693621",
      "turquoise-soft": "#e3a37b",
      "lichen": "#d2a896",
      "charcoal": "#292D2B",
      "graphite": "#373b38",
      "slate-mist": "#E8DCC8",
      "near-black": "#171918",
      "off-white": "#F7F3EA",
      "white": "#fcfaf7",
      "light-page": "#F7F3EA",
      "light-card": "#E8DCC8",
      "light-text": "#292D2B",
      "light-muted": "#4e4f4c",
      "turquoise-deep": "#8e512c",
      "mint-deep": "#954d30",
      "bark": "#5b5d59",
      "cta": "#D77B42",
      "on-cta": "#171918"
    }
  },
  {
    "id": "forest-gold",
    "name": "Forest & Gold",
    "group": "Earlier exploration",
    "description": "Premium, established, sophisticated, nature-oriented.",
    "swatches": [
      "#24372C",
      "#47634A",
      "#C2A264",
      "#DCD1B9",
      "#F4F0E6"
    ],
    "tokens": {
      "logo-turquoise": "#c6a86d",
      "logo-mint": "#DCD1B9",
      "deep-teal": "#374d3a",
      "turquoise-soft": "#cdb380",
      "lichen": "#DCD1B9",
      "charcoal": "#24372C",
      "graphite": "#334439",
      "slate-mist": "#DCD1B9",
      "near-black": "#141e18",
      "off-white": "#F4F0E6",
      "white": "#fbf9f5",
      "light-page": "#F4F0E6",
      "light-card": "#e8e1d0",
      "light-text": "#24372C",
      "light-muted": "#4a544c",
      "turquoise-deep": "#74613c",
      "mint-deep": "#6a6459",
      "bark": "#515d54",
      "cta": "#C2A264",
      "on-cta": "#141e18"
    }
  },
  {
    "id": "volcanic-earth",
    "name": "Volcanic Earth",
    "group": "Earlier exploration",
    "description": "Dramatic, cinematic, rugged and distinctive.",
    "swatches": [
      "#292B29",
      "#626761",
      "#899078",
      "#B87557",
      "#E9E4D9"
    ],
    "tokens": {
      "logo-turquoise": "#c9967f",
      "logo-mint": "#b6baab",
      "deep-teal": "#474a46",
      "turquoise-soft": "#d7b2a1",
      "lichen": "#b6baab",
      "charcoal": "#292B29",
      "graphite": "#363835",
      "slate-mist": "#c7c7b7",
      "near-black": "#171817",
      "off-white": "#E9E4D9",
      "white": "#fbfaf7",
      "light-page": "#f4f2ec",
      "light-card": "#E9E4D9",
      "light-text": "#292B29",
      "light-muted": "#525250",
      "turquoise-deep": "#8c5942",
      "mint-deep": "#636856",
      "bark": "#5a5b58",
      "cta": "#B87557",
      "on-cta": "#171817"
    }
  }
];

/** Runs before first paint so a chosen palette never flashes the original on page load. */
export const colourStudioScript = `try{var D=${JSON.stringify(
  Object.fromEntries(studioPalettes.map((p) => [p.id, p.tokens])),
)},i=localStorage.getItem('${STUDIO_STORAGE_KEY}'),t=D[i];if(t){var r=document.documentElement;for(var k in t)r.style.setProperty('--color-'+k,t[k]);r.dataset.studio=i}}catch(e){}`;

/** TEMPORARY tool: on in development, or in a build with NEXT_PUBLIC_COLOUR_STUDIO=1. */
export const colourStudioEnabled =
  process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_COLOUR_STUDIO === "1";

export type PreviewMode = "dark" | "light" | "panel";

/**
 * The role tokens (ink, bone, turquoise, cta, ...) a palette produces in each
 * area of the site, as CSS variables — mirrors theme.css + palettes.css. Used to
 * render a palette inside one element (the admin previews) without touching
 * the rest of the page: "dark" = default sections, "light" = light-mode
 * content, "panel" = deep-teal brand panels / footer.
 */
export function roleVars(t: Record<string, string>, mode: PreviewMode): Record<string, string> {
  const base = {
    "--color-cta": t.cta,
    "--color-on-cta": t["on-cta"],
    "--color-moss": t["deep-teal"],
    "--color-deep-teal": t["deep-teal"],
    "--color-stone": t["off-white"],
    "--color-limestone": t.white,
    "--color-bark": t.bark,
  };
  if (mode === "light")
    return { ...base, "--color-ink": t["light-page"], "--color-forest": t["light-card"], "--color-bone": t["light-text"], "--color-fog": t["light-muted"], "--color-turquoise": t["turquoise-deep"], "--color-mint": t["mint-deep"] };
  if (mode === "panel")
    return { ...base, "--color-ink": t["deep-teal"], "--color-forest": t["deep-teal"], "--color-bone": t["off-white"], "--color-fog": t["slate-mist"], "--color-turquoise": t["turquoise-soft"], "--color-mint": t.lichen };
  return { ...base, "--color-ink": t.charcoal, "--color-forest": t.graphite, "--color-bone": t["off-white"], "--color-fog": t["slate-mist"], "--color-turquoise": t["logo-turquoise"], "--color-mint": t["logo-mint"] };
}
