import { v4 } from "uuid";
import {
  PageComponent,
  StyleId,
  StyleTypography,
  TextStyle,
  clampFontSize,
  clampLineHeight,
  isTextBlock,
} from "../../types";
import type { DocumentState } from "./DocumentReducer";

/**
 * @generated
 * The style branches of DocumentReducer, split out so the reducer file stays
 * readable. Each is pure and returns the same state when it has nothing to
 * do, which is what keeps a refused action from burning an undo step.
 */

/** @generated — The block's own typography, as a style would store it. */
const typographyOfBlock = (component: PageComponent): StyleTypography => {
  if (!isTextBlock(component)) return {};
  const { font, fontSize, color, lineHeight, align } = component;
  return {
    ...(font !== undefined ? { font } : {}),
    ...(fontSize !== undefined ? { fontSize } : {}),
    ...(color !== undefined ? { color } : {}),
    ...(lineHeight !== undefined ? { lineHeight } : {}),
    ...(align !== undefined ? { align } : {}),
  };
};

/** @generated — Stamp a style's fields onto a block, absent fields included. */
const stamp = (component: PageComponent, style: TextStyle): PageComponent =>
  ({
    ...component,
    font: style.font,
    fontSize: style.fontSize,
    color: style.color,
    lineHeight: style.lineHeight,
    align: style.align,
  } as PageComponent);

const mapComponent = (
  state: DocumentState,
  pageId: string,
  componentId: string,
  fn: (component: PageComponent) => PageComponent
): DocumentState => ({
  ...state,
  pages: state.pages.map((page) =>
    page.id === pageId
      ? {
          ...page,
          components: page.components.map((component) =>
            component.id === componentId ? fn(component) : component
          ),
        }
      : page
  ),
});

const findComponent = (
  state: DocumentState,
  pageId: string,
  componentId: string
): PageComponent | undefined =>
  state.pages
    .find((page) => page.id === pageId)
    ?.components.find((component) => component.id === componentId);

/**
 * @generated — Capture the block's current typography as a new style and
 * link the block to it, in one step so it is exactly one undo.
 */
export const createStyle = (
  state: DocumentState,
  payload: { pageId: string; componentId: string; name: string }
): DocumentState => {
  const { pageId, componentId } = payload;
  const name = payload.name.trim();
  const source = findComponent(state, pageId, componentId);
  if (name === "" || !source || !isTextBlock(source)) return state;
  const style: TextStyle = { id: v4(), name, ...typographyOfBlock(source) };
  return mapComponent(
    { ...state, styles: { ...state.styles, [style.id]: style } },
    pageId,
    componentId,
    (component) => ({ ...component, styleId: style.id })
  );
};

/**
 * @generated — Link the block and stamp the style's values onto it, so the
 * copies it carries while linked are the ones that would resurface on detach.
 */
export const setComponentStyle = (
  state: DocumentState,
  payload: { pageId: string; componentId: string; styleId: StyleId }
): DocumentState => {
  const { pageId, componentId, styleId } = payload;
  const style = state.styles[styleId];
  const target = findComponent(state, pageId, componentId);
  if (!style || !target || !isTextBlock(target)) return state;
  return mapComponent(state, pageId, componentId, (component) => ({
    ...stamp(component, style),
    styleId,
  }));
};

/**
 * @generated — Drop the link. The style's *current* values are stamped first
 * (not the ones captured at link time, which go stale as the style is
 * redefined), so detaching changes nothing on the page.
 */
export const clearComponentStyle = (
  state: DocumentState,
  payload: { pageId: string; componentId: string }
): DocumentState => {
  const { pageId, componentId } = payload;
  const target = findComponent(state, pageId, componentId);
  if (!target || !isTextBlock(target) || target.styleId === undefined) {
    return state;
  }
  const style = state.styles[target.styleId];
  return mapComponent(state, pageId, componentId, (component) => {
    const { styleId: _styleId, ...rest } = component as typeof target;
    return style ? stamp(rest, style) : rest;
  });
};

/**
 * @generated — Redefine a style for every block linked to it. Blocks are not
 * touched: they resolve the style at render. Size is clamped on the way in
 * like a block's own; an explicit `undefined` clears the field, which reads
 * as the leaf default.
 */
export const updateStyle = (
  state: DocumentState,
  payload: { styleId: StyleId; changes: Partial<StyleTypography> }
): DocumentState => {
  const { styleId, changes } = payload;
  const style = state.styles[styleId];
  if (!style) return state;
  const next: TextStyle = { ...style, ...changes };
  if (next.fontSize !== undefined) next.fontSize = clampFontSize(next.fontSize);
  if (next.lineHeight !== undefined) {
    next.lineHeight = clampLineHeight(next.lineHeight);
  }
  return { ...state, styles: { ...state.styles, [styleId]: next } };
};
