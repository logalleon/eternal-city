import { Font } from "./font";

export enum ComponentType {
  Title = "Title",
  Text = "Text",
  Byline = "Byline",
  Image = "Image",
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
  /** Stamped from `newBlockFont` at insert. Absent = render as Souvenir. */
  font?: Font;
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
}

export type PageComponent = Title | Text | Byline | Image;

/** @generated — Components that can still appear in the page flow. */
export type FlowComponent = Exclude<PageComponent, Image>;

/** @generated — Out of the page flow, positioned by `position` instead. */
export const isAbsolute = (component: PageComponent): boolean =>
  component.position !== undefined;

const TYPE_LABEL: Record<ComponentType, string> = {
  [ComponentType.Title]: "Title",
  [ComponentType.Text]: "Text",
  [ComponentType.Byline]: "Byline",
  [ComponentType.Image]: "Image",
};

const snippet = (text: string): string =>
  text.length <= 16 ? text : `${text.slice(0, 16).trimEnd()}…`;

/** @generated — Object-viewer label: type plus a snippet to tell objects apart. */
export const componentLabel = (component: PageComponent): string => {
  if (component.componentType === ComponentType.Image) {
    return `Image · ${snippet(component.alt)}`;
  }
  return `${TYPE_LABEL[component.componentType]} · ${snippet(component.text)}`;
};

export type Page = {
  id: string;
  number: number;
  components: PageComponent[];
};
