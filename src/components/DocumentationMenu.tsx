import { Menu } from "@base-ui/react/menu";
import { CornerPanel } from "../design/CornerPanel";
import ChevronDownIcon from "../design/icons/ChevronDownIcon";
import { menuSurface, menuItem } from "../design/recipes";

export interface DocumentationMenuLink {
  label: string;
  href: string;
  reload?: boolean;
}

export default function DocumentationMenu({
  label,
  links,
  description,
  compact = false,
}: {
  label: string;
  links: DocumentationMenuLink[];
  description?: string;
  compact?: boolean;
}) {
  return (
    <Menu.Root modal={false}>
      <Menu.Trigger
        aria-label={label}
        className={
          compact
            ? "grid h-8 w-7 cursor-pointer place-items-center rounded-control font-quattro text-secondary hover:bg-primary/6 hover:text-primary pointer-coarse:size-11 mobile:size-11"
            : "flex min-h-11 items-center gap-3 rounded-control px-3 font-quattro text-xs text-secondary hover:bg-primary/6 hover:text-primary"
        }
      >
        {!compact && label}
        <ChevronDownIcon className="size-3.5" />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner
          align={compact ? "end" : "start"}
          sideOffset={8}
          collisionPadding={16}
          className="z-50"
        >
          <Menu.Popup
            className={
              menuSurface +
              " w-56 transition-[opacity,translate] duration-190 ease-[cubic-bezier(.22,1.35,.36,1)] data-ending-style:opacity-0 data-ending-style:duration-100 data-starting-style:-translate-y-1 data-starting-style:opacity-0 motion-reduce:transition-none"
            }
          >
            <CornerPanel quiet className="w-full gap-0 p-1">
              <Menu.Group className="max-h-[min(70dvh,480px)] w-full scrollbar-brand overflow-auto overscroll-contain">
                {description && (
                  <Menu.GroupLabel className="block px-2 py-1.5 text-xs text-secondary">
                    {description}
                  </Menu.GroupLabel>
                )}
                {links.map((link) => (
                  <Menu.Item
                    key={link.href}
                    className={menuItem}
                    render={<a href={link.href} data-astro-reload={link.reload ? "" : undefined} />}
                  >
                    {link.label}
                  </Menu.Item>
                ))}
              </Menu.Group>
            </CornerPanel>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
