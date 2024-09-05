import { useContext } from "react";
import { DocumentContext, DocumentState } from "../store/Document";
import { Page } from "./Page";

export const Document = () => {
  const documentState = useContext<DocumentState>(DocumentContext);
  const { pages } = documentState;

  return (
    <div className="document">
      {pages.map((page) => (
        <Page key={page.id} page={page} />
      ))}
    </div>
  );
};
