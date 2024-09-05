import { FC, useContext } from "react";
import { Page as PageType } from "../types";
import { AddMenu } from "./menus";
import {
  UserInterfaceContext,
  UserInterfaceState,
} from "../store/UserInterface";

export const Page: FC<{ page: PageType }> = ({ page }) => {
  const ui = useContext<UserInterfaceState>(UserInterfaceContext);
  const { number } = page;
  const { columns } = ui;

  return (
    <div className="page-wrapper">
      <div className={`page columns-${columns}`}>
        <AddMenu />
      </div>

      <div className="page-number-raw">{number}</div>
    </div>
  );
};
