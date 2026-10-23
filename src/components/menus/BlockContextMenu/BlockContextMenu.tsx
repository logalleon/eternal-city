import { FC, useContext, useState } from "react";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import {
  AlignHorizontalCenter,
  AlignVerticalCenter,
  DeleteOutline,
  OpenWith,
} from "@mui/icons-material";
import {
  BlockFont,
  ComponentType,
  Divider as DividerType,
  Font,
  Image,
  PageComponent,
  StyleTypography,
  Table,
  TextBlock,
  isAbsolute,
  isTextBlock,
} from "../../../types";
import { Axis } from "../../../utils";
import {
  DocumentActionTypes,
  DocumentContext,
  DocumentDispatchContext,
} from "../../../store/Document";
import { typographyOf } from "../../blockStyle";
import {
  ColorSubmenu,
  DividerColorSubmenu,
  DividerRows,
  DividerStyleSubmenu,
  FontSubmenu,
  ImageBlendSubmenu,
  ImageFilterSubmenu,
  ImageRows,
  StyleSubmenu,
  TableColorSubmenu,
  TableRows,
  TextRows,
} from "./components";

export type MenuPosition = { top: number; left: number };

/**
 * @generated — The per-block tools, opened by right-click at the pointer.
 * Replaces the hover toolbar: a one-line block was too small to hover
 * reliably, and the pointer could not leave it to reach the buttons.
 *
 * Shared by flow blocks (Editable) and absolute objects (AbsoluteBlock). The
 * rows follow the block — one row group per kind, in `components/` — then
 * "Make absolute" only in the flow, centering only once absolute: placement
 * is meaningless for a block the flow positions. Every field change reuses
 * UPDATE_COMPONENT — except face, size and ink on a block linked to a style,
 * which go to UPDATE_STYLE and so redefine the style for every block using
 * it. That routing is explicit here (`updateTypography`) rather than hidden
 * in the reducer. Editing, making absolute, centering and deleting are the
 * caller's — it owns the measured element and the draft — so they arrive as
 * callbacks and this file stays about the menu.
 */
export const BlockContextMenu: FC<{
  pageId: string;
  component: PageComponent;
  position: MenuPosition | null;
  onClose: () => void;
  onRemove: () => void;
  onEdit?: () => void;
  onMakeAbsolute?: () => void;
  onCenter?: (axis: Axis) => void;
}> = ({
  pageId,
  component,
  position,
  onClose,
  onRemove,
  onEdit,
  onMakeAbsolute,
  onCenter,
}) => {
  const { styles } = useContext(DocumentContext);
  const dispatch = useContext(DocumentDispatchContext);
  const [fontAnchor, setFontAnchor] = useState<null | HTMLElement>(null);
  const [colorAnchor, setColorAnchor] = useState<null | HTMLElement>(null);
  const [styleAnchor, setStyleAnchor] = useState<null | HTMLElement>(null);
  const [textStyleAnchor, setTextStyleAnchor] = useState<null | HTMLElement>(
    null,
  );
  const [filterAnchor, setFilterAnchor] = useState<null | HTMLElement>(null);
  const [blendAnchor, setBlendAnchor] = useState<null | HTMLElement>(null);

  const update = (changes: Partial<PageComponent>) =>
    dispatch({
      type: DocumentActionTypes.UPDATE_COMPONENT,
      payload: { pageId, componentId: component.id, changes },
    });

  const closeAll = () => {
    setFontAnchor(null);
    setColorAnchor(null);
    setStyleAnchor(null);
    setTextStyleAnchor(null);
    setFilterAnchor(null);
    setBlendAnchor(null);
    onClose();
  };

  const absolute = isAbsolute(component);
  const text: TextBlock | null = isTextBlock(component) ? component : null;
  const divider: DividerType | null =
    component.componentType === ComponentType.Divider ? component : null;
  const table: Table | null =
    component.componentType === ComponentType.Table ? component : null;
  const image: Image | null =
    component.componentType === ComponentType.Image ? component : null;

  const linkedStyle =
    text?.styleId === undefined ? undefined : styles[text.styleId];
  const typography: StyleTypography = text
    ? typographyOf(text, styles)
    : { font: table?.font, fontSize: table?.fontSize, color: table?.color };

  // Face, size, ink, leading and alignment: the style's when the block is linked to one.
  const updateTypography = (changes: Partial<StyleTypography>) =>
    linkedStyle
      ? dispatch({
          type: DocumentActionTypes.UPDATE_STYLE,
          payload: { styleId: linkedStyle.id, changes },
        })
      : update(changes);

  const selectFont = (font: BlockFont) => {
    updateTypography({ font });
    closeAll();
  };

  // Each item closes the menu itself, so the parent's onClose is only the
  // "clicked away" path.
  const run = (action: () => void) => () => {
    action();
    closeAll();
  };

  const typographic = text ?? table;
  const current: BlockFont = typography.font ?? Font.Souvenir;

  return (
    <>
      <Menu
        open={position !== null}
        onClose={closeAll}
        anchorReference="anchorPosition"
        anchorPosition={position ?? undefined}
      >
        {text && (
          <TextRows
            text={text}
            typography={typography}
            styleName={linkedStyle?.name}
            updateTypography={updateTypography}
            onEdit={onEdit && run(onEdit)}
            onOpenStyle={setTextStyleAnchor}
            onOpenFont={setFontAnchor}
            onOpenColor={setColorAnchor}
          />
        )}
        {divider && (
          <DividerRows
            divider={divider}
            update={update}
            onOpenColor={setColorAnchor}
            onOpenStyle={setStyleAnchor}
          />
        )}
        {table && (
          <TableRows
            table={table}
            update={update}
            onOpenFont={setFontAnchor}
            onOpenColor={setColorAnchor}
          />
        )}
        {image && (
          <ImageRows
            image={image}
            onOpenFilter={setFilterAnchor}
            onOpenBlend={setBlendAnchor}
            onTogglePixelated={() =>
              update({ pixelated: image.pixelated ? undefined : true })
            }
          />
        )}
        {!absolute && onMakeAbsolute && (
          <MenuItem onClick={run(onMakeAbsolute)}>
            <ListItemIcon>
              <OpenWith fontSize="small" />
            </ListItemIcon>
            <ListItemText>Make absolute</ListItemText>
          </MenuItem>
        )}
        {absolute && onCenter && (
          <MenuItem onClick={run(() => onCenter(Axis.Horizontal))}>
            <ListItemIcon>
              <AlignHorizontalCenter fontSize="small" />
            </ListItemIcon>
            <ListItemText>Center horizontally</ListItemText>
          </MenuItem>
        )}
        {absolute && onCenter && (
          <MenuItem onClick={run(() => onCenter(Axis.Vertical))}>
            <ListItemIcon>
              <AlignVerticalCenter fontSize="small" />
            </ListItemIcon>
            <ListItemText>Center vertically</ListItemText>
          </MenuItem>
        )}
        <MenuItem onClick={run(onRemove)}>
          <ListItemIcon>
            <DeleteOutline fontSize="small" />
          </ListItemIcon>
          <ListItemText>Delete</ListItemText>
        </MenuItem>
      </Menu>
      {typographic && (
        <FontSubmenu
          anchor={fontAnchor}
          current={current}
          onSelect={selectFont}
          onClose={() => setFontAnchor(null)}
        />
      )}
      {text && (
        <StyleSubmenu
          anchor={textStyleAnchor}
          pageId={pageId}
          component={text}
          onClose={() => setTextStyleAnchor(null)}
        />
      )}
      {text && (
        <ColorSubmenu
          anchor={colorAnchor}
          component={{ ...text, color: typography.color }}
          // Ink is typography and may redefine a style; the highlighter is
          // the block's own either way.
          onChange={(changes) =>
            "color" in changes
              ? updateTypography({ color: changes.color })
              : update(changes)
          }
          onClose={() => setColorAnchor(null)}
        />
      )}
      {divider && (
        <DividerColorSubmenu
          anchor={colorAnchor}
          value={divider.color}
          onChange={(color) => update({ color })}
          onClose={() => setColorAnchor(null)}
        />
      )}
      {divider && (
        <DividerStyleSubmenu
          anchor={styleAnchor}
          component={divider}
          onSelect={(style) => {
            update({ style });
            setStyleAnchor(null);
          }}
          onClose={() => setStyleAnchor(null)}
        />
      )}
      {image && (
        <ImageFilterSubmenu
          anchor={filterAnchor}
          image={image}
          onSelect={(filter) => update({ filter })}
          onClose={() => setFilterAnchor(null)}
        />
      )}
      {image && (
        <ImageBlendSubmenu
          anchor={blendAnchor}
          image={image}
          onSelect={(blend) => update({ blend })}
          onClose={() => setBlendAnchor(null)}
        />
      )}
      {table && (
        <TableColorSubmenu
          anchor={colorAnchor}
          table={table}
          onChange={update}
          onClose={() => setColorAnchor(null)}
        />
      )}
    </>
  );
};
