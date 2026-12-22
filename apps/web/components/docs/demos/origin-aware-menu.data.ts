export interface MenuActionFixture {
  id: string;
  label: string;
  shortcut?: string;
  danger?: boolean;
  disabled?: boolean;
  separatorBefore?: boolean;
}

/** Project-level actions shown in the OriginAwareMenu demo. */
export const projectMenuActions: MenuActionFixture[] = [
  { id: "duplicate", label: "Duplicate project", shortcut: "⌘D" },
  { id: "invite", label: "Invite teammate", shortcut: "⌘I" },
  { id: "archive", label: "Archive project" },
  { id: "transfer", label: "Transfer ownership", disabled: true },
  {
    id: "delete",
    label: "Delete project",
    shortcut: "⌘⌫",
    danger: true,
    separatorBefore: true,
  },
];
