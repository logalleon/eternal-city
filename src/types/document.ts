export enum ComponentType {
  Title = "Title",
  Text = "Text",
  Byline = "Byline",
}

export enum TitleType {
  ZineTitle = "ZineTitle",
  ZineSubtitle = "ZineSubtitle",
  SectionTitle = "SectionTitle",
  Subtitle = "Subtitle",
}

/** Offset in inches from the page's top-left trim corner. @generated */
export type AbsolutePosition = { x: number; y: number };

export interface BaseComponent {
  id: string;
  index: number;
  editing: boolean;
  /**
   * @generated
   * Present once the block has been made absolute: it leaves the page flow
   * and is positioned by inches instead. Presence is the discriminator —
   * there is deliberately no separate boolean to keep in sync.
   */
  position?: AbsolutePosition;
}

export interface Title extends BaseComponent {
  componentType: ComponentType.Title;
  text: string;
  titleType: TitleType;
}

export interface Text extends BaseComponent {
  componentType: ComponentType.Text;
  text: string;
}

export interface Byline extends BaseComponent {
  componentType: ComponentType.Byline;
  text: string;
}

export type PageComponent = Title | Text | Byline;

/** @generated — Out of the page flow, positioned by `position` instead. */
export const isAbsolute = (component: PageComponent): boolean =>
  component.position !== undefined;

const TYPE_LABEL: Record<ComponentType, string> = {
  [ComponentType.Title]: "Title",
  [ComponentType.Text]: "Text",
  [ComponentType.Byline]: "Byline",
};

const snippet = (text: string): string =>
  text.length <= 16 ? text : `${text.slice(0, 16).trimEnd()}…`;

/** @generated — Object-viewer label: type plus a snippet to tell objects apart. */
export const componentLabel = (component: PageComponent): string =>
  `${TYPE_LABEL[component.componentType]} · ${snippet(component.text)}`;

export type Page = {
  id: string;
  number: number;
  components: PageComponent[];
};
