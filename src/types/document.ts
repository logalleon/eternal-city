import { TextAlign } from "./align";
import { BlockColor } from "./color";
import { DividerStyle } from "./divider";
import { BlendMode, ImageFilter } from "./imageEffects";
import { BlockFont } from "./font";
import { StyleId } from "./style";
import { TableCells, TableColumnWidths } from "./table";

export enum ComponentType {
  Title = "Title",
  Text = "Text",
  Byline = "Byline",
  Image = "Image",
  Divider = "Divider",
  Table = "Table",
}

export enum TitleType {
  ZineTitle = "ZineTitle",
  ZineSubtitle = "ZineSubtitle",
  SectionTitle = "SectionTitle",
  Subtitle = "Subtitle",
}

/** Offset in inches from the page's top-left trim corner. @generated */
export type AbsolutePosition = { x: number; y: number };

/** An image's native size in pixels, probed once at insert. @generated */
export type NaturalSize = { w: number; h: number };

export interface BaseComponent {
  id: string;
  index: number;
  editing: boolean;
  /**
   * Present when the author has pinned this object: the object viewer offers
   * only unlock, and REMOVE_COMPONENT refuses it. An authoring concern like
   * `editing`, but one that survives a save — an accidental delete is exactly
   * what it exists to prevent, and a lock that reset on reload would be a
   * riddle, not a feature. Never prints. Only the object viewer sets it, so
   * only absolute objects can be locked.
   */
  locked?: boolean;
  /**
   * @generated
   * Present once the block has been made absolute: it leaves the page flow
   * and is positioned by inches instead. Presence is the discriminator —
   * there is deliberately no separate boolean to keep in sync.
   */
  position?: AbsolutePosition;
}

/**
 * @generated
 * Blocks that render author-typed copy, and so can carry a typeface. Not on
 * BaseComponent, because a font is meaningless on an Image — the same
 * distinction FlowComponent draws below.
 *
 * Documentation rather than enforcement: UPDATE_COMPONENT casts its merged
 * result, so nothing stops a `font` reaching an Image at runtime. Every call
 * site is typed FlowComponent, so nothing does.
 */
export interface TextComponent extends BaseComponent {
  text: string;
  /**
   * Stamped from `newBlockFont` at insert. Absent = render as Fraunces; a
   * system-installed family is stored as its plain name.
   */
  font?: BlockFont;
  /**
   * @generated — px override of the leaf variant's size, stamped from
   * `newBlockFontSize` at insert. Absent = the variant's size. Always clamped
   * to [MIN_FONT_SIZE, MAX_FONT_SIZE] on its way in.
   */
  fontSize?: number;
  /**
   * @generated — Ink override, `#rrggbb`. Absent = the leaf's own color, so a
   * zine title stays oxblood and a byline stays secondary until the author
   * says otherwise. Sits beside `font` rather than on BaseComponent for the
   * same reason: an Image has no text to ink.
   */
  color?: BlockColor;
  /**
   * @generated — Highlighter behind the text, `#rrggbb`. Absent = none, which
   * is not the same as white: white is an opaque marker the author chose, and
   * it covers whatever it sits on.
   */
  highlight?: BlockColor;
  /** @generated — Absent = left. Meaningless on an Image, like `font`. */
  align?: TextAlign;
  /**
   * @generated — Unitless multiple of the font size. Absent = the leaf
   * variant's leading. Clamped to [MIN_LINE_HEIGHT, MAX_LINE_HEIGHT].
   */
  lineHeight?: number;
  /**
   * @generated — Present = linked to a project style: the style's `font`,
   * `fontSize`, `color` and `lineHeight` win at render and the block's own copies above are
   * inert. They are re-stamped from the style on detach, so unlinking never
   * changes what prints. Not applicable to Table or Divider.
   */
  styleId?: StyleId;
}

export interface Title extends TextComponent {
  componentType: ComponentType.Title;
  titleType: TitleType;
}

export interface Text extends TextComponent {
  componentType: ComponentType.Text;
}

export interface Byline extends TextComponent {
  componentType: ComponentType.Byline;
}

/**
 * @generated
 * Images are absolute by construction — page size varies and an image's
 * natural size is unknown before insert, so there is no meaningful flow slot.
 * `position` therefore narrows BaseComponent's optional field to required.
 * Shadows the DOM `Image` constructor in modules that import it — deliberate,
 * to keep the naming symmetry with Title / Text / Byline.
 */
export interface Image extends BaseComponent {
  componentType: ComponentType.Image;
  /** Data URL — no backend and no persistence yet. */
  src: string;
  alt: string;
  /** Required: images never sit in the flow. */
  position: AbsolutePosition;
  /**
   * Stored rather than read back off the decoded `img`, so the printed size is
   * derivable synchronously — by the object viewer deciding whether the image
   * crosses the fold, and by the leaf sizing itself on first paint instead of
   * after a decode round-trip.
   */
  natural: NaturalSize;
  /** 1 = native resolution (px → in at 96dpi). Scalar, so ratio can't drift. */
  scale?: number;
  /** @generated — Preset CSS filter on the pixels. Absent = none. */
  filter?: ImageFilter;
  /**
   * @generated — How the image combines with the absolute objects beneath it
   * on its page. Absent = normal. Only objects in the same layer blend: the
   * paper fill and flow text sit below `.page-absolute`'s stacking context.
   */
  blend?: BlendMode;
  /**
   * @generated — Scale with hard pixel edges (`image-rendering: pixelated`)
   * instead of smoothing, for low-res dithers and pixel art. `true` or
   * absent, like `locked`.
   */
  pixelated?: true;
}

/**
 * @generated
 * A horizontal rule. Flow-only in practice: it has no intrinsic width, so out
 * of the flow it would collapse to nothing — the context menu never offers to
 * make one absolute. Not a TextComponent: nothing to type, font or align.
 */
export interface Divider extends BaseComponent {
  componentType: ComponentType.Divider;
  /** px above and below the rule. Absent = DEFAULT_DIVIDER_PADDING. */
  padding?: number;
  /** px. Absent = DEFAULT_DIVIDER_THICKNESS. */
  thickness?: number;
  /** `#rrggbb`. Absent = the page's ink. */
  color?: BlockColor;
  /** A CSS border-style. Absent = solid. */
  style?: DividerStyle;
}

/**
 * @generated
 * A grid of plain-text cells, edited one cell at a time in place. Flow-only
 * like Divider: the context menu never offers to make one absolute. Not a
 * TextComponent — there is no single `text`, and no highlight or align yet —
 * but `font`, `fontSize` and `color` share its names on purpose, so the
 * load-time repairs keyed on those names cover a table for free.
 */
export interface Table extends BaseComponent {
  componentType: ComponentType.Table;
  /** Rectangular, at least 1×1. Rows and columns are derived from it. */
  cells: TableCells;
  /** Shares summing to 1, one per column. Absent = equal columns. */
  columnWidths?: TableColumnWidths;
  /** Stamped from `newBlockFont` at insert. Absent = Fraunces. */
  font?: BlockFont;
  /** px. Absent = DEFAULT_TABLE_FONT_SIZE. Clamped like TextComponent's. */
  fontSize?: number;
  /** Cell ink, `#rrggbb`. Absent = the page's ink. */
  color?: BlockColor;
  /** `#rrggbb`. Absent = the page's ink. */
  borderColor?: BlockColor;
  /** px on every side of every cell. Absent = DEFAULT_TABLE_CELL_PADDING. */
  cellPadding?: number;
}

export type PageComponent = Title | Text | Byline | Image | Divider | Table;

/** @generated — Components that can still appear in the page flow. */
export type FlowComponent = Exclude<PageComponent, Image>;

/** @generated — Blocks with author-typed copy: the ones the inline field edits. */
export type TextBlock = Title | Text | Byline;

// @generated — A table rather than an exclusion list, so adding a block type
// is a compile error here instead of a silent "yes, treat it as text".
const TEXT_BLOCK: Record<ComponentType, boolean> = {
  [ComponentType.Title]: true,
  [ComponentType.Text]: true,
  [ComponentType.Byline]: true,
  [ComponentType.Image]: false,
  [ComponentType.Divider]: false,
  [ComponentType.Table]: false,
};

export const isTextBlock = (component: PageComponent): component is TextBlock =>
  TEXT_BLOCK[component.componentType];

/** @generated — Out of the page flow, positioned by `position` instead. */
export const isAbsolute = (component: PageComponent): boolean =>
  component.position !== undefined;

const TYPE_LABEL: Record<ComponentType, string> = {
  [ComponentType.Title]: "Title",
  [ComponentType.Text]: "Text",
  [ComponentType.Byline]: "Byline",
  [ComponentType.Image]: "Image",
  [ComponentType.Divider]: "Divider",
  [ComponentType.Table]: "Table",
};

const snippet = (text: string): string =>
  text.length <= 16 ? text : `${text.slice(0, 16).trimEnd()}…`;

/** @generated — Object-viewer label: type plus a snippet to tell objects apart. */
export const componentLabel = (component: PageComponent): string => {
  if (component.componentType === ComponentType.Image) {
    return `Image · ${snippet(component.alt)}`;
  }
  if (component.componentType === ComponentType.Divider) {
    return TYPE_LABEL[component.componentType];
  }
  if (component.componentType === ComponentType.Table) {
    const { cells } = component;
    return `Table · ${cells.length}×${cells[0].length}`;
  }
  return `${TYPE_LABEL[component.componentType]} · ${snippet(component.text)}`;
};

export type Page = {
  id: string;
  number: number;
  components: PageComponent[];
  /**
   * @generated — Paper fill, `#rrggbb`. Absent = white. Fills the trim box;
   * a home printer's unprintable margin still shows as white edges.
   */
  paper?: BlockColor;
};
