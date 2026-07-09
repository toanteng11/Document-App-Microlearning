import { lazy, type ComponentType, type LazyExoticComponent } from "react";

export function lazyNamed<TProps extends object = Record<string, never>>(
  loader: () => Promise<Record<string, unknown>>,
  exportName: string
): LazyExoticComponent<ComponentType<TProps>> {
  return lazy(async () => {
    const module = await loader();
    const component = module[exportName];

    if (!component) {
      throw new Error(`Lazy route export "${exportName}" was not found.`);
    }

    return {
      default: component as ComponentType<TProps>
    };
  });
}
