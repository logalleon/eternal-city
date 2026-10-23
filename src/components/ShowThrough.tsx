import { FC, useContext } from "react";
import { facingPage, foldSide } from "../types";
import { DocumentContext } from "../store/Document";
import {
  Mode,
  UserInterfaceContext,
  UserInterfaceProvider,
  UserInterfaceState,
} from "../store/UserInterface";
import { overleaf } from "../utils";
import { Page } from "./Page";

/** The ghost never hosts a gesture. */
const noPreview = () => undefined;

/**
 * @generated
 * The page printed on the back of this leaf, seen through the paper: mirrored,
 * faint, inert. A proofing aid for thin stock — line the front up against the
 * back, spot heavy ink that will ghost through — so it is UI state, never
 * prints, and the print twin forces it off.
 *
 * It is a second rendering of a real page under its own UI provider, seeded
 * from the live one with every authoring affordance off — and with
 * `showThrough` off, which is what stops it rendering a ghost of its own.
 * The mirror is CSS (see _proof.scss): both pages of a leaf are the same
 * width, so flipping the overleaf about its own box lines its fold edge up
 * with ours.
 */
export const ShowThrough: FC<{ number: number }> = ({ number }) => {
  const ui = useContext<UserInterfaceState>(UserInterfaceContext);
  const { pages } = useContext(DocumentContext);
  const page = overleaf(pages, number);
  if (!page) return null;

  const ghostUi: UserInterfaceState = {
    ...ui,
    mode: Mode.ViewingMode,
    showBleed: false,
    showThrough: false,
    selectedComponentId: null,
  };

  return (
    <div className="page-showthrough" aria-hidden="true">
      <UserInterfaceProvider initialState={ghostUi}>
        <Page
          page={page}
          side={foldSide(page.number)}
          facing={facingPage(pages, page.number - 1)}
          preview={null}
          onPreview={noPreview}
        />
      </UserInterfaceProvider>
    </div>
  );
};
