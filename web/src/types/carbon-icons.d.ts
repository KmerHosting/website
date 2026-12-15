// Icon descriptors of @carbon/icons (one file per icon and size).
declare module '@carbon/icons/es/*.js' {
  type IconNode = { elem: string; attrs: Record<string, string | number>; content?: IconNode[] }
  const descriptor: IconNode
  export default descriptor
}
