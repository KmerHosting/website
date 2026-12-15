import 'solid-js'

declare module 'solid-js' {
  namespace JSX {
    interface IntrinsicElements {
      'kh-slot': HTMLAttributes<HTMLElement> & { 'data-slot': string }
      'kh-island': HTMLAttributes<HTMLElement> & { 'data-name': string; 'data-id': string; 'data-props': string }
    }
  }
}
