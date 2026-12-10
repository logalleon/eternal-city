import { BlendMode, ComponentType, PageComponent } from "../types";

/**  — An object's blend mode; only images carry one. */
export const blendOf = (component: PageComponent): BlendMode | undefined =>
  component.componentType === ComponentType.Image ? component.blend : undefined;
